"""HTTP endpoints for events."""

from fastapi import APIRouter, status

from app.dependencies import AdminUser, EventServiceDep
from app.schemas import EventCreate, EventResponse

router = APIRouter(prefix="/api/events", tags=["events"])


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(request: EventCreate, service: EventServiceDep, _: AdminUser):
    return service.create(request)
