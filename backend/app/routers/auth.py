"""HTTP endpoints for authentication."""

from fastapi import APIRouter, status

from app.dependencies import AuthServiceDep
from app.schemas import LoginRequest, RegisterRequest, TokenResponse, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(request: RegisterRequest, service: AuthServiceDep):
    return service.register(request)


@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, service: AuthServiceDep):
    token, user = service.login(request)
    return TokenResponse(access_token=token, user=UserResponse.model_validate(user))
