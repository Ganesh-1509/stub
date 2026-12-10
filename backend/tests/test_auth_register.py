"""POST /api/auth/register"""

VALID_USER = {"name": "Asha Rao", "email": "asha@example.com", "password": "s3cret-pass"}


def test_register_creates_user_and_returns_it_without_password(client):
    response = client.post("/api/auth/register", json=VALID_USER)

    assert response.status_code == 201
    body = response.json()
    assert body["id"] > 0
    assert body["name"] == "Asha Rao"
    assert body["email"] == "asha@example.com"
    assert body["role"] == "user"
    assert "password" not in body
    assert "password_hash" not in body


def test_register_stores_a_hashed_password_not_the_plain_one(client, db_session):
    from app.models import User

    client.post("/api/auth/register", json=VALID_USER)

    user = db_session.query(User).filter_by(email="asha@example.com").one()
    assert user.password_hash != "s3cret-pass"


def test_register_with_existing_email_is_rejected(client):
    client.post("/api/auth/register", json=VALID_USER)

    response = client.post("/api/auth/register", json={**VALID_USER, "name": "Other"})

    assert response.status_code == 409
    assert response.json()["detail"] == "Email is already registered"


def test_email_is_treated_case_insensitively(client):
    client.post("/api/auth/register", json=VALID_USER)

    response = client.post(
        "/api/auth/register", json={**VALID_USER, "email": "ASHA@Example.com"}
    )

    assert response.status_code == 409


def test_register_with_invalid_email_is_rejected(client):
    response = client.post("/api/auth/register", json={**VALID_USER, "email": "not-an-email"})

    assert response.status_code == 422


def test_register_with_short_password_is_rejected(client):
    response = client.post("/api/auth/register", json={**VALID_USER, "password": "short"})

    assert response.status_code == 422


def test_register_with_blank_name_is_rejected(client):
    response = client.post("/api/auth/register", json={**VALID_USER, "name": "   "})

    assert response.status_code == 422


def test_register_cannot_choose_to_be_admin(client):
    response = client.post("/api/auth/register", json={**VALID_USER, "role": "admin"})

    assert response.status_code == 201
    assert response.json()["role"] == "user"
