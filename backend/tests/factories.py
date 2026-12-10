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
