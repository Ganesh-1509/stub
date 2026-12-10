"""HTTP endpoints for events."""

from typing import Annotated

from fastapi import APIRouter, Query, status

from app.dependencies import AdminUser, CurrentUser, EventServiceDep
from app.schemas import EventCreate, EventResponse, EventSearch

router = APIRouter(prefix="/api/events", tags=["events"])


@router.get("", response_model=list[EventResponse])
def list_upcoming_events(service: EventServiceDep, _: CurrentUser):
    return service.list_upcoming()


@router.get("/search", response_model=list[EventResponse])
def search_events(
    filters: Annotated[EventSearch, Query()], service: EventServiceDep, _: CurrentUser
):
    return service.search(filters)


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(request: EventCreate, service: EventServiceDep, _: AdminUser):
    return service.create(request)
