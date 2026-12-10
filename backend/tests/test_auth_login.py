"""POST /api/auth/login"""

import pytest

from app.config import get_settings
from app.security import decode_access_token

USER = {"name": "Asha Rao", "email": "asha@example.com", "password": "s3cret-pass"}


@pytest.fixture
def registered_user(client):
    return client.post("/api/auth/register", json=USER).json()


def test_login_returns_a_bearer_token_for_the_user(client, registered_user):
    response = client.post(
        "/api/auth/login", json={"email": USER["email"], "password": USER["password"]}
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    claims = decode_access_token(body["access_token"], secret=get_settings().jwt_secret)
    assert claims.user_id == registered_user["id"]
    assert claims.role == "user"


def test_login_also_returns_the_user_profile(client, registered_user):
    response = client.post(
        "/api/auth/login", json={"email": USER["email"], "password": USER["password"]}
    )

    assert response.json()["user"] == registered_user


def test_login_email_is_case_insensitive(client, registered_user):
    response = client.post(
        "/api/auth/login", json={"email": "ASHA@example.COM", "password": USER["password"]}
    )

    assert response.status_code == 200


def test_login_with_wrong_password_is_rejected(client, registered_user):
    response = client.post(
        "/api/auth/login", json={"email": USER["email"], "password": "wrong-password"}
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_login_with_unknown_email_gives_the_same_error(client):
    # Same message as a wrong password, so attackers can't discover which emails exist.
    response = client.post(
        "/api/auth/login", json={"email": "nobody@example.com", "password": "whatever-123"}
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"
