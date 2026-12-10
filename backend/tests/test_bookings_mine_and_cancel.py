"""GET /api/bookings/me and POST /api/bookings/{id}/cancel"""

from tests.factories import days_from_now, insert_booking, insert_event


def book(client, headers, event_id, tickets=1):
    return client.post(
        f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers
    ).json()


def cancel(client, headers, booking_id):
    return client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)


# --- My bookings ---------------------------------------------------------------


def test_my_bookings_requires_login(client):
    assert client.get("/api/bookings/me").status_code == 401


def test_my_bookings_lists_only_my_bookings_newest_first(
    client, db_session, user_headers, other_user_headers
):
    first = insert_event(db_session, code="A", name="First")
    second = insert_event(db_session, code="B", name="Second")
    book(client, user_headers, first.id)
    book(client, other_user_headers, first.id)
    book(client, user_headers, second.id)

    response = client.get("/api/bookings/me", headers=user_headers)

    assert response.status_code == 200
    assert [b["event"]["name"] for b in response.json()] == ["Second", "First"]


def test_my_bookings_shows_whether_each_can_be_cancelled(client, db_session, user_headers):
    upcoming = insert_event(db_session, code="UP")
    started = insert_event(db_session, code="GONE", starts_at=days_from_now(-1))
    book(client, user_headers, upcoming.id)
    insert_booking(db_session, user_email="user@example.com", event=started)

    bookings = {
        b["event"]["code"]: b for b in client.get("/api/bookings/me", headers=user_headers).json()
    }

    assert bookings["UP"]["can_cancel"] is True
    assert bookings["GONE"]["can_cancel"] is False


# --- Cancel --------------------------------------------------------------------


def test_cancelling_marks_the_booking_cancelled_and_returns_seats(client, db_session, user_headers):
    event = insert_event(db_session, seats_available=10)
    booking = book(client, user_headers, event.id, tickets=4)

    response = cancel(client, user_headers, booking["id"])

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"
    assert response.json()["cancelled_at"] is not None
    assert response.json()["can_cancel"] is False
    seats = client.get(f"/api/events/{event.id}", headers=user_headers).json()["seats_available"]
    assert seats == 10


def test_cancelled_bookings_stay_in_my_history(client, db_session, user_headers):
    event = insert_event(db_session)
    booking = book(client, user_headers, event.id)
    cancel(client, user_headers, booking["id"])

    mine = client.get("/api/bookings/me", headers=user_headers).json()

    assert mine[0]["status"] == "cancelled"


def test_only_the_booker_can_cancel(client, db_session, user_headers, other_user_headers):
    event = insert_event(db_session, seats_available=10)
    booking = book(client, user_headers, event.id, tickets=2)

    response = cancel(client, other_user_headers, booking["id"])

    assert response.status_code == 403
    assert response.json()["detail"] == "You can only cancel your own bookings"
    seats = client.get(f"/api/events/{event.id}", headers=user_headers).json()["seats_available"]
    assert seats == 8


def test_a_booking_cannot_be_cancelled_twice(client, db_session, user_headers):
    event = insert_event(db_session, seats_available=10)
    booking = book(client, user_headers, event.id, tickets=2)
    cancel(client, user_headers, booking["id"])

    response = cancel(client, user_headers, booking["id"])

    assert response.status_code == 409
    assert response.json()["detail"] == "Booking is already cancelled"
    seats = client.get(f"/api/events/{event.id}", headers=user_headers).json()["seats_available"]
    assert seats == 10


def test_cannot_cancel_after_the_event_has_started(client, db_session, user_headers):
    event = insert_event(db_session, starts_at=days_from_now(-1), seats_available=5)
    booking = insert_booking(db_session, user_email="user@example.com", event=event, tickets=2)

    response = cancel(client, user_headers, booking.id)

    assert response.status_code == 400
    assert response.json()["detail"] == "Event has already started"


def test_cancelling_a_missing_booking_returns_404(client, user_headers):
    response = cancel(client, user_headers, 999999)

    assert response.status_code == 404
    assert response.json()["detail"] == "Booking not found"


def test_cancel_requires_login(client):
    assert client.post("/api/bookings/1/cancel").status_code == 401


# --- Deleting an event ----------------------------------------------------------


def test_deleting_an_event_removes_its_bookings(client, db_session, user_headers, admin_headers):
    event = insert_event(db_session)
    book(client, user_headers, event.id)

    client.delete(f"/api/events/{event.id}", headers=admin_headers)

    assert client.get("/api/bookings/me", headers=user_headers).json() == []
