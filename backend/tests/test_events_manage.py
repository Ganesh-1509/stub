"""GET/PUT/DELETE /api/events/{id} and POST /api/events/{id}/add-seats"""

from tests.factories import days_from_now, future, insert_event

# --- View one ------------------------------------------------------------------


def test_any_logged_in_user_can_view_an_event(client, db_session, user_headers):
    event = insert_event(db_session, code="ROCK")

    response = client.get(f"/api/events/{event.id}", headers=user_headers)

    assert response.status_code == 200
    assert response.json()["code"] == "ROCK"


def test_viewing_a_missing_event_returns_404(client, user_headers):
    response = client.get("/api/events/999999", headers=user_headers)

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"


# --- Update --------------------------------------------------------------------


def test_admin_can_update_some_fields_and_keep_the_rest(client, db_session, admin_headers):
    event = insert_event(db_session, code="ROCK", name="Rock Night", venue="Arena")

    response = client.put(
        f"/api/events/{event.id}",
        json={"name": "Rock Night Live", "price": 75},
        headers=admin_headers,
    )

    assert response.status_code == 200
    body = response.json()
    assert body["name"] == "Rock Night Live"
    assert body["price"] == 75
    assert body["venue"] == "Arena"
    assert body["code"] == "ROCK"


def test_regular_user_cannot_update_an_event(client, db_session, user_headers):
    event = insert_event(db_session)

    response = client.put(f"/api/events/{event.id}", json={"name": "X"}, headers=user_headers)

    assert response.status_code == 403


def test_updating_to_another_events_code_is_rejected(client, db_session, admin_headers):
    insert_event(db_session, code="TAKEN")
    event = insert_event(db_session, code="MINE")

    response = client.put(f"/api/events/{event.id}", json={"code": "taken"}, headers=admin_headers)

    assert response.status_code == 409
    assert response.json()["detail"] == "Event code 'TAKEN' already exists"


def test_an_event_can_keep_its_own_code_on_update(client, db_session, admin_headers):
    event = insert_event(db_session, code="MINE")

    response = client.put(f"/api/events/{event.id}", json={"code": "MINE"}, headers=admin_headers)

    assert response.status_code == 200


def test_cannot_move_an_event_into_the_past(client, db_session, admin_headers):
    event = insert_event(db_session)

    response = client.put(
        f"/api/events/{event.id}",
        json={"starts_at": "2020-01-01T10:00:00+00:00"},
        headers=admin_headers,
    )

    assert response.status_code == 400


def test_can_reschedule_to_a_future_date(client, db_session, admin_headers):
    event = insert_event(db_session)
    new_date = future(60)

    response = client.put(
        f"/api/events/{event.id}", json={"starts_at": new_date}, headers=admin_headers
    )

    assert response.status_code == 200


def test_updating_a_missing_event_returns_404(client, admin_headers):
    response = client.put("/api/events/999999", json={"name": "X"}, headers=admin_headers)

    assert response.status_code == 404


# --- Delete --------------------------------------------------------------------


def test_admin_can_delete_an_event(client, db_session, admin_headers):
    event = insert_event(db_session)

    response = client.delete(f"/api/events/{event.id}", headers=admin_headers)

    assert response.status_code == 204
    assert client.get(f"/api/events/{event.id}", headers=admin_headers).status_code == 404


def test_regular_user_cannot_delete_an_event(client, db_session, user_headers):
    event = insert_event(db_session)

    response = client.delete(f"/api/events/{event.id}", headers=user_headers)

    assert response.status_code == 403


def test_deleting_a_missing_event_returns_404(client, admin_headers):
    assert client.delete("/api/events/999999", headers=admin_headers).status_code == 404


# --- Add seats -----------------------------------------------------------------


def test_admin_can_add_seats(client, db_session, admin_headers):
    event = insert_event(db_session, seats_available=10, capacity=10)

    response = client.post(
        f"/api/events/{event.id}/add-seats", json={"seats": 50}, headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 60
    assert response.json()["capacity"] == 60


def test_adding_seats_reopens_a_sold_out_event(client, db_session, admin_headers):
    event = insert_event(db_session, seats_available=0, capacity=10)

    response = client.post(
        f"/api/events/{event.id}/add-seats", json={"seats": 5}, headers=admin_headers
    )

    assert response.json()["is_bookable"] is True


def test_regular_user_cannot_add_seats(client, db_session, user_headers):
    event = insert_event(db_session)

    response = client.post(
        f"/api/events/{event.id}/add-seats", json={"seats": 5}, headers=user_headers
    )

    assert response.status_code == 403


def test_seats_to_add_must_be_a_positive_whole_number(client, db_session, admin_headers):
    event = insert_event(db_session)
    url = f"/api/events/{event.id}/add-seats"

    assert client.post(url, json={"seats": 0}, headers=admin_headers).status_code == 422
    assert client.post(url, json={"seats": -3}, headers=admin_headers).status_code == 422
    assert client.post(url, json={"seats": 2.5}, headers=admin_headers).status_code == 422


def test_cannot_add_seats_to_a_past_event(client, db_session, admin_headers):
    event = insert_event(db_session, starts_at=days_from_now(-1))

    response = client.post(
        f"/api/events/{event.id}/add-seats", json={"seats": 5}, headers=admin_headers
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Event has already started"


def test_adding_seats_to_a_missing_event_returns_404(client, admin_headers):
    response = client.post("/api/events/999999/add-seats", json={"seats": 5}, headers=admin_headers)

    assert response.status_code == 404
