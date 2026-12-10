"""Shared pytest fixtures.

API tests run against a real PostgreSQL test database (event_booking_test).
Tables are created once per test run and emptied before every test, so each
test starts from a clean, predictable state.
"""

from collections.abc import Iterator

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
