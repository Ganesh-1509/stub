"""Business rules for registering and logging in users."""

from sqlalchemy.exc import IntegrityError

from app.errors import AuthenticationFailed, Conflict
from app.models import Role, User
from app.repositories.user_repository import UserRepository
from app.schemas import LoginRequest, RegisterRequest
from app.security import (
    DEFAULT_PASSWORD_ROUNDS,
    create_access_token,
    hash_password,
    verify_password,
)

INVALID_CREDENTIALS = "Invalid email or password"


class AuthService:
    def __init__(
        self,
        users: UserRepository,
        jwt_secret: str,
        jwt_expires_minutes: int,
        password_rounds: int = DEFAULT_PASSWORD_ROUNDS,
    ):
        self.users = users
        self.jwt_secret = jwt_secret
        self.jwt_expires_minutes = jwt_expires_minutes
        self.password_rounds = password_rounds

    def register(self, request: RegisterRequest) -> User:
        email = request.email.lower()
        if self.users.find_by_email(email):
            raise Conflict("Email is already registered")

        user = User(
            name=request.name,
            email=email,
            password_hash=hash_password(request.password, self.password_rounds),
            role=Role.USER,  # admins are never created through public registration
        )
        try:
            return self.users.add(user)
        except IntegrityError as error:
            # Two simultaneous sign-ups with the same email: the unique index wins.
            self.users.session.rollback()
            raise Conflict("Email is already registered") from error

    def login(self, request: LoginRequest) -> tuple[str, User]:
        """Return (access_token, user) when the credentials are correct."""
        user = self.users.find_by_email(request.email.lower())
        if user is None or not verify_password(request.password, user.password_hash):
            raise AuthenticationFailed(INVALID_CREDENTIALS)

        token = create_access_token(
            user_id=user.id,
            role=user.role,
            secret=self.jwt_secret,
            expires_minutes=self.jwt_expires_minutes,
        )
        return token, user
