"""POST /api/events (admin only) and the authentication rules for protected endpoints."""

from tests.factories import event_payload


def test_admin_can_create_an_event(client, admin_headers):
    response = client.post("/api/events", json=event_payload(), headers=admin_headers)

    assert response.status_code == 201
    body = response.json()
    assert body["id"] > 0
    assert body["code"] == "ROCK-2027"
    assert body["name"] == "Rock Night"
    assert body["venue"] == "Stadium Arena"
    assert body["category"] == "concert"
    assert body["price"] == 49.99
    assert body["seats_available"] == 100
    assert body["capacity"] == 100
    assert body["is_bookable"] is True


def test_creating_an_event_requires_a_token(client):
    response = client.post("/api/events", json=event_payload())

    assert response.status_code == 401


def test_an_invalid_token_is_rejected(client):
    headers = {"Authorization": "Bearer not-a-real-token"}

    response = client.post("/api/events", json=event_payload(), headers=headers)

    assert response.status_code == 401


def test_regular_user_cannot_create_an_event(client, user_headers):
    response = client.post("/api/events", json=event_payload(), headers=user_headers)

    assert response.status_code == 403
    assert response.json()["detail"] == "Admin access required"


def test_event_code_must_be_unique(client, admin_headers):
    client.post("/api/events", json=event_payload(), headers=admin_headers)

    response = client.post(
        "/api/events", json=event_payload(name="Another Night"), headers=admin_headers
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "Event code 'ROCK-2027' already exists"


def test_event_code_uniqueness_ignores_case_and_spaces(client, admin_headers):
    client.post("/api/events", json=event_payload(code="ROCK-2027"), headers=admin_headers)

    response = client.post(
        "/api/events", json=event_payload(code=" rock-2027 "), headers=admin_headers
    )

    assert response.status_code == 409


def test_event_in_the_past_is_rejected(client, admin_headers):
    response = client.post(
        "/api/events",
        json=event_payload(starts_at="2020-01-01T10:00:00+00:00"),
        headers=admin_headers,
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Event date must be in the future"


def test_unknown_category_is_rejected(client, admin_headers):
    response = client.post(
        "/api/events", json=event_payload(category="cooking"), headers=admin_headers
    )

    assert response.status_code == 422


def test_negative_price_is_rejected(client, admin_headers):
    response = client.post("/api/events", json=event_payload(price=-1), headers=admin_headers)

    assert response.status_code == 422


def test_negative_seats_are_rejected(client, admin_headers):
    response = client.post("/api/events", json=event_payload(seats=-5), headers=admin_headers)

    assert response.status_code == 422


def test_validation_errors_have_a_readable_message(client, admin_headers):
    response = client.post("/api/events", json=event_payload(price=-1), headers=admin_headers)

    assert response.json()["detail"] == "price: Input should be greater than or equal to 0"


def test_token_of_a_deleted_user_is_rejected(client, db_session, admin_headers):
    from app.models import User

    db_session.query(User).filter_by(email="admin@example.com").delete()
    db_session.commit()

    response = client.post("/api/events", json=event_payload(), headers=admin_headers)

    assert response.status_code == 401
