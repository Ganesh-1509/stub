"""FastAPI dependency wiring.

Builds services with their repositories, and resolves the current user from
the "Authorization: Bearer <token>" header.
"""

from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_session
from app.errors import AuthenticationFailed, PermissionDenied
from app.models import Role, User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.repositories.stats_repository import StatsRepository
from app.repositories.user_repository import UserRepository
from app.security import InvalidTokenError, decode_access_token
from app.services.auth_service import AuthService
from app.services.booking_service import BookingService
from app.services.event_service import EventService
from app.services.stats_service import StatsService

SessionDep = Annotated[Session, Depends(get_session)]

# auto_error=False: we raise our own 401 with a consistent error body.
bearer_scheme = HTTPBearer(auto_error=False)


# --- Services ------------------------------------------------------------------


def get_auth_service(session: SessionDep) -> AuthService:
    settings = get_settings()
    return AuthService(
        UserRepository(session),
        jwt_secret=settings.jwt_secret,
        jwt_expires_minutes=settings.jwt_expires_minutes,
        password_rounds=settings.password_rounds,
    )


def get_event_service(session: SessionDep) -> EventService:
    return EventService(EventRepository(session))


def get_booking_service(session: SessionDep) -> BookingService:
    return BookingService(BookingRepository(session), EventRepository(session))


def get_stats_service(session: SessionDep) -> StatsService:
    return StatsService(StatsRepository(session))


AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]
EventServiceDep = Annotated[EventService, Depends(get_event_service)]
BookingServiceDep = Annotated[BookingService, Depends(get_booking_service)]
StatsServiceDep = Annotated[StatsService, Depends(get_stats_service)]


# --- Current user ----------------------------------------------------------------


def get_current_user(
    session: SessionDep,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
) -> User:
    if credentials is None:
        raise AuthenticationFailed("Not authenticated")
    try:
        claims = decode_access_token(credentials.credentials, secret=get_settings().jwt_secret)
    except InvalidTokenError as error:
        raise AuthenticationFailed("Invalid or expired token") from error

    user = UserRepository(session).find_by_id(claims.user_id)
    if user is None:
        raise AuthenticationFailed("Invalid or expired token")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_admin(user: CurrentUser) -> User:
    if user.role != Role.ADMIN:
        raise PermissionDenied("Admin access required")
    return user


AdminUser = Annotated[User, Depends(require_admin)]
