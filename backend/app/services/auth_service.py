"""Business rules for registering and logging in users."""

from sqlalchemy.exc import IntegrityError

from app.errors import Conflict
from app.models import Role, User
from app.repositories.user_repository import UserRepository
from app.schemas import RegisterRequest
from app.security import hash_password


class AuthService:
    def __init__(self, users: UserRepository):
        self.users = users

    def register(self, request: RegisterRequest) -> User:
        email = request.email.lower()
        if self.users.find_by_email(email):
            raise Conflict("Email is already registered")

        user = User(
            name=request.name,
            email=email,
            password_hash=hash_password(request.password),
            role=Role.USER,  # admins are never created through public registration
        )
        try:
            return self.users.add(user)
        except IntegrityError as error:
            # Two simultaneous sign-ups with the same email: the unique index wins.
            self.users.session.rollback()
            raise Conflict("Email is already registered") from error
