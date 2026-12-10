"""Command-line tools.

    python -m app.cli create-admin --name "Admin" --email admin@example.com --password secret123
    python -m app.cli seed

Admins cannot sign up through the public API (registration always creates a
regular user), so the first admin is created here by someone with server access.
"""

import argparse
from datetime import UTC, datetime, time, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Event, Role, User
from app.security import hash_password


def create_admin(session: Session, *, name: str, email: str, password: str) -> User:
    """Create an admin, or promote an existing account (and reset its password)."""
    email = email.strip().lower()
    user = session.scalar(select(User).where(User.email == email))
    if user is None:
        user = User(name=name, email=email)
        session.add(user)
    user.role = Role.ADMIN
    user.password_hash = hash_password(password)
    session.commit()
    return user


# One-click demo accounts for reviewers (the frontend's "Try as guest / admin" buttons
# use the same details). Demo data only: never real people or real passwords.
DEMO_GUEST = {"name": "Guest", "email": "guest@stub.example", "password": "stub-guest-demo"}
DEMO_ADMIN = {"name": "Demo admin", "email": "admin@stub.example", "password": "stub-admin-demo"}


def seed_demo_users(session: Session) -> int:
    """Create (or reset) the demo guest and admin. Returns how many were new."""
    created = 0
    for details, role in ((DEMO_GUEST, Role.USER), (DEMO_ADMIN, Role.ADMIN)):
        user = session.scalar(select(User).where(User.email == details["email"]))
        if user is None:
            user = User(name=details["name"], email=details["email"])
            session.add(user)
            created += 1
        user.role = role
        user.password_hash = hash_password(details["password"])
    session.commit()
    return created


# Demo venues are in India, so start hours are India time.
INDIA = ZoneInfo("Asia/Kolkata")

# (code, name, venue, category, days from today, hour, price, seats left, capacity, description)
DEMO_EVENTS = [
    (
        "ARIJIT-BLR",
        "Arijit Singh Live",
        "Palace Grounds, Bengaluru",
        "concert",
        12,
        19,
        "2499",
        38,
        1200,
        "An evening of the songs everyone knows the words to.",
    ),
    (
        "PYCON-IN",
        "PyCon India",
        "NIMHANS Convention Centre, Bengaluru",
        "conference",
        34,
        9,
        "1800",
        410,
        800,
        "Three days of talks, workshops and sprints for the Python community.",
    ),
    (
        "IPL-MI-CSK",
        "Mumbai vs Chennai",
        "Wankhede Stadium, Mumbai",
        "sports",
        20,
        19,
        "1500",
        2200,
        30000,
        "The rivalry, under lights.",
    ),
    (
        "HAMLET-PRI",
        "Hamlet",
        "Prithvi Theatre, Mumbai",
        "theatre",
        9,
        20,
        "750",
        6,
        220,
        "A spare, modern staging of Shakespeare's tragedy.",
    ),
    (
        "ZAKIR-STANDUP",
        "Zakir Khan: Tathastu",
        "Siri Fort Auditorium, Delhi",
        "comedy",
        15,
        20,
        "999",
        180,
        1800,
        "New hour of stand-up from the sakht launda himself.",
    ),
    (
        "NH7-PUNE",
        "NH7 Weekender",
        "Mahalaxmi Lawns, Pune",
        "festival",
        45,
        14,
        "3499",
        5200,
        15000,
        "Three stages, two days, one very long weekend.",
    ),
    (
        "TDD-WKSP",
        "Test-Driven Development Workshop",
        "WeWork Galaxy, Bengaluru",
        "workshop",
        7,
        10,
        "0",
        24,
        40,
        "Hands-on red-green-refactor with Python and pytest. Free to attend.",
    ),
    (
        "JAZZ-BLUE",
        "Blue Frog Jazz Nights",
        "Blue Frog, Mumbai",
        "concert",
        4,
        21,
        "1200",
        0,
        150,
        "Late-night jazz quartet. Sold out; watch for added seats.",
    ),
    (
        "REACT-SUMMIT",
        "React India",
        "Taj Vivanta, Goa",
        "conference",
        60,
        9,
        "4500",
        290,
        600,
        "The frontend conference by the beach.",
    ),
    (
        "ISL-KBFC",
        "Kerala Blasters vs Bengaluru FC",
        "JLN Stadium, Kochi",
        "sports",
        26,
        19,
        "600",
        14000,
        40000,
        "The loudest stadium in Indian football.",
    ),
    (
        "MUGHAL-E-AZAM",
        "Mughal-e-Azam: The Musical",
        "NCPA, Mumbai",
        "theatre",
        30,
        19,
        "2200",
        95,
        1100,
        "The Broadway-scale musical of the 1960 classic.",
    ),
    (
        "POTTERY-101",
        "Weekend Pottery Basics",
        "Clay Station, Hyderabad",
        "workshop",
        10,
        11,
        "1450",
        3,
        12,
        "Wheel throwing for absolute beginners. All materials included.",
    ),
]


def seed_demo_events(session: Session) -> int:
    """Insert the demo events that aren't there yet. Returns how many were added."""
    existing = set(session.scalars(select(Event.code)))
    today = datetime.now(UTC).date()
    created = 0
    for code, name, venue, category, days, hour, price, seats, capacity, description in DEMO_EVENTS:
        if code in existing:
            continue
        session.add(
            Event(
                code=code,
                name=name,
                venue=venue,
                category=category,
                description=description,
                starts_at=datetime.combine(today + timedelta(days=days), time(hour), INDIA),
                price=Decimal(price),
                seats_available=seats,
                capacity=capacity,
            )
        )
        created += 1
    session.commit()
    return created


def main(argv: list[str] | None = None) -> None:
    from app.database import SessionLocal

    parser = argparse.ArgumentParser(prog="python -m app.cli")
    commands = parser.add_subparsers(dest="command", required=True)

    admin = commands.add_parser("create-admin", help="create or promote an admin account")
    admin.add_argument("--name", required=True)
    admin.add_argument("--email", required=True)
    admin.add_argument("--password", required=True)

    seed = commands.add_parser("seed", help="load demo events")
    seed.add_argument("--demo-users", action="store_true", help="also create the demo accounts")

    args = parser.parse_args(argv)
    with SessionLocal() as session:
        if args.command == "create-admin":
            user = create_admin(session, name=args.name, email=args.email, password=args.password)
            print(f"Admin ready: {user.email}")
        else:
            print(f"Added {seed_demo_events(session)} demo events")
            if args.demo_users:
                seed_demo_users(session)
                print(f"Demo accounts ready: {DEMO_GUEST['email']}, {DEMO_ADMIN['email']}")


if __name__ == "__main__":
    main()
