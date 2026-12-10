"""Security helpers: password hashing and JWT access tokens.

These functions are pure (no database, no global settings). The secret and
expiry are passed in, which keeps them easy to unit test.
"""

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

import bcrypt
import jwt

JWT_ALGORITHM = "HS256"
DEFAULT_PASSWORD_ROUNDS = 12  # bcrypt cost: each +1 doubles the time needed to guess passwords


class InvalidTokenError(Exception):
    """Raised when a token is malformed, tampered with, or expired."""


@dataclass(frozen=True)
class TokenClaims:
    """The information we trust from a verified token."""

    user_id: int
    role: str


def hash_password(plain_password: str, rounds: int = DEFAULT_PASSWORD_ROUNDS) -> str:
    """Return a salted bcrypt hash of the password, safe to store in the database."""
    hashed = bcrypt.hashpw(plain_password.encode("utf-8"), bcrypt.gensalt(rounds))
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check a login attempt against a stored hash."""
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


def create_access_token(*, user_id: int, role: str, secret: str, expires_minutes: int) -> str:
    """Create a signed JWT that identifies the user and their role."""
    expires_at = datetime.now(UTC) + timedelta(minutes=expires_minutes)
    # "sub" (subject) must be a string according to the JWT spec.
    payload = {"sub": str(user_id), "role": role, "exp": expires_at}
    return jwt.encode(payload, secret, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str, *, secret: str) -> TokenClaims:
    """Verify the token's signature and expiry, then return its claims."""
    try:
        payload = jwt.decode(token, secret, algorithms=[JWT_ALGORITHM])
        return TokenClaims(user_id=int(payload["sub"]), role=payload["role"])
    except (jwt.PyJWTError, KeyError, ValueError) as error:
        raise InvalidTokenError("Invalid or expired token") from error
