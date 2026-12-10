"""FastAPI dependency wiring: builds services with their repositories.

Routers ask for e.g. `AuthServiceDep` and FastAPI constructs the service
with a database session for that request.
"""

from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.database import get_session
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService

SessionDep = Annotated[Session, Depends(get_session)]


def get_auth_service(session: SessionDep) -> AuthService:
    return AuthService(UserRepository(session))


AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]
