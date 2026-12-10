"""Application settings, read from environment variables or backend/.env."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = (
        "postgresql+psycopg://event_booking:event_booking@localhost:5432/event_booking"
    )
    test_database_url: str = (
        "postgresql+psycopg://event_booking:event_booking@localhost:5432/event_booking_test"
    )
    jwt_secret: str = "dev-only-secret-change-me-in-production-please"
    jwt_expires_minutes: int = 60
    # Lowered only in tests to keep them fast; never lower it in production.
    password_rounds: int = 12
    cors_origins: list[str] = ["http://localhost:5173"]


@lru_cache
def get_settings() -> Settings:
    """Settings are loaded once and shared (and can be overridden in tests)."""
    return Settings()
