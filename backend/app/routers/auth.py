"""HTTP endpoints for authentication."""

from fastapi import APIRouter, status

from app.dependencies import AuthServiceDep
from app.schemas import RegisterRequest, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(request: RegisterRequest, service: AuthServiceDep):
    return service.register(request)
