"""POST /api/bookings/{id}/restore: undo a cancellation."""

from tests.factories import days_from_now, insert_booking, insert_event


def book(client, headers, event_id, tickets=1):
    return client.post(
        f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers
    ).json()


def cancel(client, headers, booking_id):
    return client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)


def restore(client, headers, booking_id):
    return client.post(f"/api/bookings/{booking_id}/restore", headers=headers)


def seats_left(client, headers, event_id):
    return client.get(f"/api/events/{event_id}", headers=headers).json()["seats_available"]


def test_restoring_a_cancelled_booking_confirms_it_and_takes_the_seats_again(
    client, db_session, user_headers
):
    event = insert_event(db_session, seats_available=10)
    booking = book(client, user_headers, event.id, tickets=3)
    cancel(client, user_headers, booking["id"])

    response = restore(client, user_headers, booking["id"])

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "confirmed"
    assert body["cancelled_at"] is None
    assert body["can_cancel"] is True
    assert seats_left(client, user_headers, event.id) == 7


def test_restore_keeps_the_original_price(client, db_session, user_headers, admin_headers):
    event = insert_event(db_session, price=20)
    booking = book(client, user_headers, event.id, tickets=2)
    cancel(client, user_headers, booking["id"])
    client.put(f"/api/events/{event.id}", json={"price": 99}, headers=admin_headers)

    response = restore(client, user_headers, booking["id"])

    assert response.json()["total_price"] == 40


def test_only_the_booker_can_restore(client, db_session, user_headers, other_user_headers):
    event = insert_event(db_session, seats_available=10)
    booking = book(client, user_headers, event.id, tickets=2)
    cancel(client, user_headers, booking["id"])

    response = restore(client, other_user_headers, booking["id"])

    assert response.status_code == 403
    assert response.json()["detail"] == "You can only change your own bookings"
    assert seats_left(client, user_headers, event.id) == 10


def test_a_confirmed_booking_cannot_be_restored(client, db_session, user_headers):
    event = insert_event(db_session, seats_available=10)
    booking = book(client, user_headers, event.id, tickets=2)

    response = restore(client, user_headers, booking["id"])

    assert response.status_code == 409
    assert response.json()["detail"] == "Booking is not cancelled"
    assert seats_left(client, user_headers, event.id) == 8


def test_restore_fails_when_the_seats_have_been_taken(
    client, db_session, user_headers, other_user_headers
):
    event = insert_event(db_session, seats_available=4)
    booking = book(client, user_headers, event.id, tickets=3)
    cancel(client, user_headers, booking["id"])
    book(client, other_user_headers, event.id, tickets=2)

    response = restore(client, user_headers, booking["id"])

    assert response.status_code == 400
    assert response.json()["detail"] == "Only 2 seats left for this event"
    assert seats_left(client, user_headers, event.id) == 2


def test_restore_fails_after_the_event_has_started(client, db_session, user_headers):
    event = insert_event(db_session, starts_at=days_from_now(-1), seats_available=5)
    booking = insert_booking(
        db_session, user_email="user@example.com", event=event, tickets=2, status="cancelled"
    )

    response = restore(client, user_headers, booking.id)

    assert response.status_code == 400
    assert response.json()["detail"] == "Event has already started"


def test_restoring_a_missing_booking_returns_404(client, user_headers):
    assert restore(client, user_headers, 999999).status_code == 404


def test_restore_requires_login(client):
    assert client.post("/api/bookings/1/restore").status_code == 401
