"""Edge cases that only happen when two requests collide.

Repositories are replaced with small stubs so we can simulate "the check
passed, but another request inserted the same value just before us". This
is one benefit of services depending on repositories rather than on SQL.
"""

from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy.exc import IntegrityError

from app.errors import Conflict
from app.models import Event
from app.schemas import EventCreate, EventUpdate, RegisterRequest
from app.services.auth_service import AuthService
from app.services.event_service import EventService


class StubSession:
    def __init__(self):
        self.rolled_back = False

    def rollback(self):
        self.rolled_back = True


class LosesTheRaceRepository:
    """Says the value is free, then fails on insert like a unique index would."""

    def __init__(self, existing=None):
        self.session = StubSession()
        self.existing = existing

    def find_by_email(self, email):
        return None

    def find_by_code(self, code):
        return None

    def find_by_id(self, _id):
        return self.existing

    def add(self, _entity):
        raise IntegrityError("INSERT", {}, Exception("duplicate key"))

    def save(self, _entity):
        raise IntegrityError("UPDATE", {}, Exception("duplicate key"))


def test_concurrent_duplicate_registration_becomes_a_conflict():
    repository = LosesTheRaceRepository()
    service = AuthService(repository, jwt_secret="x" * 32, jwt_expires_minutes=5, password_rounds=4)

    with pytest.raises(Conflict, match="Email is already registered"):
        service.register(RegisterRequest(name="A", email="a@example.com", password="password1"))
    assert repository.session.rolled_back


def _event_request(**overrides):
    values = dict(
        code="dup",
        name="N",
        venue="V",
        category="concert",
        starts_at=datetime.now(UTC) + timedelta(days=5),
        price=10,
        seats=5,
    )
    values.update(overrides)
    return values


def test_concurrent_duplicate_event_code_on_create_becomes_a_conflict():
    repository = LosesTheRaceRepository()

    with pytest.raises(Conflict, match="Event code 'DUP' already exists"):
        EventService(repository).create(EventCreate(**_event_request()))
    assert repository.session.rolled_back


def test_concurrent_duplicate_event_code_on_update_becomes_a_conflict():
    existing = Event(id=1, code="MINE", starts_at=datetime.now(UTC) + timedelta(days=5))
    repository = LosesTheRaceRepository(existing=existing)

    with pytest.raises(Conflict, match="Event code 'DUP' already exists"):
        EventService(repository).update(1, EventUpdate(code="dup"))
    assert repository.session.rolled_back
