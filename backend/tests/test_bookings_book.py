"""POST /api/events/{id}/book"""

from decimal import Decimal

import pytest

from tests.factories import days_from_now, insert_event


def book(client, headers, event_id, tickets):
    return client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)


def seats_left(client, headers, event_id) -> int:
    return client.get(f"/api/events/{event_id}", headers=headers).json()["seats_available"]


def test_booking_requires_login(client, db_session):
    event = insert_event(db_session)

    response = client.post(f"/api/events/{event.id}/book", json={"tickets": 1})

    assert response.status_code == 401


def test_booking_creates_a_confirmed_booking_with_total_price(client, db_session, user_headers):
    event = insert_event(db_session, price=Decimal("49.99"), seats_available=100)

    response = book(client, user_headers, event.id, 3)

    assert response.status_code == 201
    body = response.json()
    assert body["tickets"] == 3
    assert body["unit_price"] == 49.99
    assert body["total_price"] == 149.97
    assert body["status"] == "confirmed"
    assert body["booked_at"]
    assert body["cancelled_at"] is None
    assert body["event"]["id"] == event.id
    assert body["event"]["name"] == "Rock Night"


def test_booking_reduces_seats_available(client, db_session, user_headers):
    event = insert_event(db_session, seats_available=10)

    book(client, user_headers, event.id, 4)

    assert seats_left(client, user_headers, event.id) == 6


def test_can_book_exactly_the_remaining_seats(client, db_session, user_headers):
    event = insert_event(db_session, seats_available=3)

    response = book(client, user_headers, event.id, 3)

    assert response.status_code == 201
    assert seats_left(client, user_headers, event.id) == 0


def test_total_price_uses_the_price_at_booking_time(
    client, db_session, user_headers, admin_headers
):
    event = insert_event(db_session, price=Decimal("20"))
    booking = book(client, user_headers, event.id, 2).json()

    client.put(f"/api/events/{event.id}", json={"price": 99}, headers=admin_headers)

    mine = client.get("/api/bookings/me", headers=user_headers).json()
    assert mine[0]["id"] == booking["id"]
    assert mine[0]["total_price"] == 40


@pytest.mark.parametrize("tickets", [0, -1, 2.5, "two", None])
def test_invalid_ticket_counts_are_rejected_and_seats_unchanged(
    client, db_session, user_headers, tickets
):
    event = insert_event(db_session, seats_available=10)

    response = book(client, user_headers, event.id, tickets)

    assert response.status_code == 422
    assert seats_left(client, user_headers, event.id) == 10


def test_cannot_book_more_tickets_than_seats_available(client, db_session, user_headers):
    event = insert_event(db_session, seats_available=3)

    response = book(client, user_headers, event.id, 4)

    assert response.status_code == 400
    assert response.json()["detail"] == "Only 3 seats left for this event"
    assert seats_left(client, user_headers, event.id) == 3


def test_cannot_book_a_sold_out_event(client, db_session, user_headers):
    event = insert_event(db_session, seats_available=0)

    response = book(client, user_headers, event.id, 1)

    assert response.status_code == 400
    assert response.json()["detail"] == "This event is sold out"


def test_cannot_book_an_event_that_has_started(client, db_session, user_headers):
    event = insert_event(db_session, starts_at=days_from_now(-1), seats_available=10)

    response = book(client, user_headers, event.id, 1)

    assert response.status_code == 400
    assert response.json()["detail"] == "Event has already started"


def test_booking_a_missing_event_returns_404(client, user_headers):
    assert book(client, user_headers, 999999, 1).status_code == 404


def test_concurrent_bookings_never_oversell(db_session, user_headers):
    """20 people try to grab 1 ticket each for an event with only 5 seats, all at once.

    Exactly 5 must succeed and the event must end at 0 seats, never below.
    """
    from concurrent.futures import ThreadPoolExecutor

    from sqlalchemy import select

    from app.errors import ValidationFailed
    from app.models import Event, User
    from app.repositories.booking_repository import BookingRepository
    from app.repositories.event_repository import EventRepository
    from app.schemas import BookingRequest
    from app.services.booking_service import BookingService
    from tests.conftest import TestSession

    event = insert_event(db_session, seats_available=5)
    user_id = db_session.scalar(select(User.id).where(User.email == "user@example.com"))

    def attempt(_):
        with TestSession() as session:
            service = BookingService(BookingRepository(session), EventRepository(session))
            user = session.get(User, user_id)
            try:
                service.book(user, event.id, BookingRequest(tickets=1))
                return "ok"
            except ValidationFailed:
                return "rejected"

    with ThreadPoolExecutor(max_workers=20) as pool:
        results = list(pool.map(attempt, range(20)))

    assert results.count("ok") == 5
    assert results.count("rejected") == 15
    db_session.expire_all()
    assert db_session.get(Event, event.id).seats_available == 0
