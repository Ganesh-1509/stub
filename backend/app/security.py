"""Security helpers: password hashing and JWT access tokens."""

import bcrypt


def hash_password(plain_password: str) -> str:
    """Return a salted bcrypt hash of the password, safe to store in the database."""
    hashed = bcrypt.hashpw(plain_password.encode("utf-8"), bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check a login attempt against a stored hash."""
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
