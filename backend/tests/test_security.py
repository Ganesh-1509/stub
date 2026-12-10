"""Unit tests for password hashing and JWT helpers (no database needed)."""

import pytest

from app.security import (
    InvalidTokenError,
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_hashed_password_is_not_the_plain_password():
    hashed = hash_password("s3cret-pass")

    assert hashed != "s3cret-pass"


def test_correct_password_verifies_against_its_hash():
    hashed = hash_password("s3cret-pass")

    assert verify_password("s3cret-pass", hashed) is True


def test_wrong_password_does_not_verify():
    hashed = hash_password("s3cret-pass")

    assert verify_password("wrong-pass", hashed) is False


# --- JWT access tokens -------------------------------------------------------

SECRET = "test-secret-key-that-is-long-enough-for-hs256"


def test_token_round_trip_returns_user_id_and_role():
    token = create_access_token(user_id=42, role="admin", secret=SECRET, expires_minutes=5)

    claims = decode_access_token(token, secret=SECRET)

    assert claims.user_id == 42
    assert claims.role == "admin"


def test_token_signed_with_another_secret_is_rejected():
    token = create_access_token(user_id=1, role="user", secret=SECRET, expires_minutes=5)

    with pytest.raises(InvalidTokenError):
        decode_access_token(token, secret="a-completely-different-secret-value!!")


def test_expired_token_is_rejected():
    token = create_access_token(user_id=1, role="user", secret=SECRET, expires_minutes=-1)

    with pytest.raises(InvalidTokenError):
        decode_access_token(token, secret=SECRET)


def test_garbage_token_is_rejected():
    with pytest.raises(InvalidTokenError):
        decode_access_token("not-a-jwt", secret=SECRET)
