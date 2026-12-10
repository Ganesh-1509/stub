"""Command-line helpers: creating an admin and loading demo events."""

from sqlalchemy import func, select

from app.cli import create_admin, seed_demo_events
from app.models import Event, User
from app.security import verify_password


def test_create_admin_creates_a_user_with_the_admin_role(db_session):
    create_admin(db_session, name="Root", email="Root@Example.com", password="admin-pass-1")

    user = db_session.scalar(select(User).where(User.email == "root@example.com"))
    assert user.role == "admin"
    assert verify_password("admin-pass-1", user.password_hash)


def test_create_admin_promotes_an_existing_user(db_session, client):
    client.post(
        "/api/auth/register",
        json={"name": "Asha", "email": "asha@example.com", "password": "user-pass-1"},
    )

    create_admin(db_session, name="Asha", email="asha@example.com", password="new-pass-123")

    db_session.expire_all()
    user = db_session.scalar(select(User).where(User.email == "asha@example.com"))
    assert user.role == "admin"
    assert verify_password("new-pass-123", user.password_hash)


def test_seed_creates_upcoming_demo_events_across_categories(db_session):
    created = seed_demo_events(db_session)

    events = list(db_session.scalars(select(Event)))
    assert created == len(events) >= 8
    assert {e.category for e in events} >= {"concert", "conference", "sports", "theatre"}
    assert not any(e.has_started for e in events)
    # Includes a sold-out event so the UI can demonstrate the disabled Book button.
    assert any(e.seats_available == 0 for e in events)


def test_seeding_twice_does_not_duplicate_events(db_session):
    seed_demo_events(db_session)

    created_again = seed_demo_events(db_session)

    assert created_again == 0
    count = db_session.scalar(select(func.count()).select_from(Event))
    assert count >= 8


def test_demo_events_start_at_evening_or_daytime_hours_in_india(db_session):
    from zoneinfo import ZoneInfo

    seed_demo_events(db_session)

    for event in db_session.scalars(select(Event)):
        local = event.starts_at.astimezone(ZoneInfo("Asia/Kolkata"))
        assert 9 <= local.hour <= 21, f"{event.code} starts at {local:%H:%M} IST"
        assert local.minute == 0
