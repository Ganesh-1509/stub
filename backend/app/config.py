"""Application settings, read from environment variables or backend/.env."""

from functools import lru_cache

from pydantic import field_validator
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

    @field_validator("database_url", "test_database_url")
    @classmethod
    def use_the_psycopg_driver(cls, url: str) -> str:
        """Hosts such as Neon and Render give `postgres(ql)://` URLs; SQLAlchemy needs
        the driver named, so a pasted URL works as-is."""
        for prefix in ("postgresql://", "postgres://"):
            if url.startswith(prefix):
                return "postgresql+psycopg://" + url.removeprefix(prefix)
        return url


@lru_cache
def get_settings() -> Settings:
    """Settings are loaded once and shared (and can be overridden in tests)."""
    return Settings()
