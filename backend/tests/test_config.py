"""Settings: database URLs from hosting providers work as pasted."""

import pytest

from app.config import Settings


@pytest.mark.parametrize(
    "given",
    [
        "postgresql://user:pw@db.example.com/app?sslmode=require",
        "postgres://user:pw@db.example.com/app?sslmode=require",
    ],
)
def test_plain_postgres_urls_get_the_psycopg_driver(given):
    settings = Settings(database_url=given, test_database_url=given)

    expected = "postgresql+psycopg://user:pw@db.example.com/app?sslmode=require"
    assert settings.database_url == expected
    assert settings.test_database_url == expected


def test_a_url_that_already_names_its_driver_is_kept():
    url = "postgresql+psycopg://user:pw@localhost:5432/app"

    assert Settings(database_url=url).database_url == url
