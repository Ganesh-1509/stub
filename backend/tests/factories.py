"""Helpers that build valid test data, so each test only states what matters to it."""

from datetime import UTC, datetime, timedelta


def future(days: int = 30) -> str:
    return (datetime.now(UTC) + timedelta(days=days)).isoformat()


def event_payload(**overrides) -> dict:
    payload = {
        "code": "ROCK-2027",
        "name": "Rock Night",
        "description": "An evening of live rock.",
        "venue": "Stadium Arena",
        "category": "concert",
        "starts_at": future(30),
        "price": 49.99,
        "seats": 100,
    }
    payload.update(overrides)
    return payload


def insert_event(session, **overrides):
    """Insert an event straight into the database.

    Useful for states the API refuses to create, such as events in the past.
    """
    from decimal import Decimal

    from app.models import Event

    values = {
        "code": "EVT-1",
        "name": "Rock Night",
        "description": "",
        "venue": "Stadium Arena",
        "category": "concert",
        "starts_at": datetime.now(UTC) + timedelta(days=30),
        "price": Decimal("49.99"),
        "seats_available": 100,
        "capacity": 100,
    }
    values.update(overrides)
    event = Event(**values)
    session.add(event)
    session.commit()
    return event


def days_from_now(days: int) -> datetime:
    return datetime.now(UTC) + timedelta(days=days)
