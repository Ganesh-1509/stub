"""Shared pytest fixtures.

API tests run against a real PostgreSQL test database (event_booking_test).
Tables are created once per test run and emptied before every test, so each
test starts from a clean, predictable state.
"""

import os
from collections.abc import Iterator

# Must be set before the app reads its settings. bcrypt's minimum cost keeps tests fast.
os.environ["PASSWORD_ROUNDS"] = "4"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

import app.models  # noqa: F401  (registers the models on Base.metadata)
from app.config import get_settings
from app.database import Base, get_session
from app.main import create_app

test_engine = create_engine(get_settings().test_database_url)
TestSession = sessionmaker(bind=test_engine, autoflush=False, expire_on_commit=False)


@pytest.fixture(scope="session", autouse=True)
def create_schema() -> Iterator[None]:
    Base.metadata.drop_all(test_engine)
    Base.metadata.create_all(test_engine)
    yield
    Base.metadata.drop_all(test_engine)


@pytest.fixture(autouse=True)
def clean_tables() -> None:
    with test_engine.begin() as connection:
        for table in reversed(Base.metadata.sorted_tables):
            connection.execute(table.delete())


@pytest.fixture
def db_session() -> Iterator[Session]:
    with TestSession() as session:
        yield session


@pytest.fixture
def client() -> Iterator[TestClient]:
    app = create_app()

    def override_get_session() -> Iterator[Session]:
        with TestSession() as session:
            yield session

    app.dependency_overrides[get_session] = override_get_session
    with TestClient(app) as test_client:
        yield test_client


# --- Authenticated users ------------------------------------------------------


def _create_user_and_login(client, db_session, *, email: str, role: str) -> dict:
    """Insert a user directly (so we can create admins), then log in through the API."""
    from app.models import User
    from app.security import hash_password

    db_session.add(
        User(
            name=email.split("@")[0],
            email=email,
            password_hash=hash_password("pass-1234", rounds=4),
            role=role,
        )
    )
    db_session.commit()
    token = client.post("/api/auth/login", json={"email": email, "password": "pass-1234"}).json()[
        "access_token"
    ]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers(client, db_session) -> dict:
    return _create_user_and_login(client, db_session, email="admin@example.com", role="admin")


@pytest.fixture
def user_headers(client, db_session) -> dict:
    return _create_user_and_login(client, db_session, email="user@example.com", role="user")


@pytest.fixture
def other_user_headers(client, db_session) -> dict:
    return _create_user_and_login(client, db_session, email="other@example.com", role="user")
