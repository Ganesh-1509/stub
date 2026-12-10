"""Unit tests for password hashing and JWT helpers (no database needed)."""

from app.security import hash_password, verify_password


def test_hashed_password_is_not_the_plain_password():
    hashed = hash_password("s3cret-pass")

    assert hashed != "s3cret-pass"


def test_correct_password_verifies_against_its_hash():
    hashed = hash_password("s3cret-pass")

    assert verify_password("s3cret-pass", hashed) is True


def test_wrong_password_does_not_verify():
    hashed = hash_password("s3cret-pass")

    assert verify_password("wrong-pass", hashed) is False
