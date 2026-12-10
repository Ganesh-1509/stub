"""HTTP endpoints for events.

Reading events needs any logged-in user; changing them needs an admin.
"""

from typing import Annotated

from fastapi import APIRouter, Query, Response, status

from app.dependencies import AdminUser, BookingServiceDep, CurrentUser, EventServiceDep
from app.schemas import (
    AddSeatsRequest,
    BookingRequest,
    BookingResponse,
    EventCreate,
    EventResponse,
    EventSearch,
    EventUpdate,
)

router = APIRouter(prefix="/api/events", tags=["events"])


@router.get("", response_model=list[EventResponse])
def list_upcoming_events(service: EventServiceDep, _: CurrentUser):
    return service.list_upcoming()


# Declared before "/{event_id}" so "search" is never mistaken for an id.
@router.get("/search", response_model=list[EventResponse])
def search_events(
    filters: Annotated[EventSearch, Query()], service: EventServiceDep, _: CurrentUser
):
    return service.search(filters)


@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: int, service: EventServiceDep, _: CurrentUser):
    return service.get(event_id)


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(request: EventCreate, service: EventServiceDep, _: AdminUser):
    return service.create(request)


@router.put("/{event_id}", response_model=EventResponse)
def update_event(event_id: int, request: EventUpdate, service: EventServiceDep, _: AdminUser):
    return service.update(event_id, request)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: int, service: EventServiceDep, _: AdminUser):
    service.delete(event_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(event_id: int, request: AddSeatsRequest, service: EventServiceDep, _: AdminUser):
    return service.add_seats(event_id, request)


@router.post(
    "/{event_id}/book", response_model=BookingResponse, status_code=status.HTTP_201_CREATED
)
def book_tickets(
    event_id: int, request: BookingRequest, service: BookingServiceDep, user: CurrentUser
):
    return service.book(user, event_id, request)
