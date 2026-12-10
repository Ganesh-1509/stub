"""Business rules for managing events."""

from collections.abc import Callable
from datetime import UTC, datetime

from sqlalchemy.exc import IntegrityError

from app.errors import Conflict, NotFound, ValidationFailed
from app.models import Event
from app.repositories.event_repository import EventRepository
from app.schemas import AddSeatsRequest, EventCreate, EventSearch, EventUpdate


def utc_now() -> datetime:
    return datetime.now(UTC)


class EventService:
    def __init__(self, events: EventRepository, clock: Callable[[], datetime] = utc_now):
        self.events = events
        self.clock = clock  # injectable, so time-based rules are easy to test

    def create(self, request: EventCreate) -> Event:
        self._ensure_in_future(request.starts_at)
        self._ensure_code_is_free(request.code)

        event = Event(
            code=request.code,
            name=request.name,
            description=request.description,
            venue=request.venue,
            category=request.category,
            starts_at=request.starts_at,
            price=request.price,
            seats_available=request.seats,
            capacity=request.seats,
            image_url=request.image_url or None,
        )
        try:
            return self.events.add(event)
        except IntegrityError as error:  # a concurrent create took the same code
            self.events.session.rollback()
            raise Conflict(self._duplicate_code_message(request.code)) from error

    def get(self, event_id: int) -> Event:
        event = self.events.find_by_id(event_id)
        if event is None:
            raise NotFound("Event not found")
        return event

    def update(self, event_id: int, request: EventUpdate) -> Event:
        event = self.get(event_id)
        changes = request.model_dump(exclude_unset=True)

        if "starts_at" in changes:
            self._ensure_in_future(changes["starts_at"])
        if "code" in changes:
            self._ensure_code_is_free(changes["code"], ignore_event_id=event.id)

        for field, value in changes.items():
            setattr(event, field, value)
        try:
            return self.events.save(event)
        except IntegrityError as error:
            self.events.session.rollback()
            raise Conflict(self._duplicate_code_message(changes["code"])) from error

    def delete(self, event_id: int) -> None:
        self.events.delete(self.get(event_id))

    def add_seats(self, event_id: int, request: AddSeatsRequest) -> Event:
        event = self.get(event_id)
        if event.starts_at <= self.clock():
            raise ValidationFailed("Event has already started")
        return self.events.add_seats(event.id, request.seats)

    def list_upcoming(self) -> list[Event]:
        return self.events.search_upcoming(EventSearch(), now=self.clock())

    def search(self, filters: EventSearch) -> list[Event]:
        if (
            filters.min_price is not None
            and filters.max_price is not None
            and filters.min_price > filters.max_price
        ):
            raise ValidationFailed("min_price cannot be greater than max_price")
        if filters.date_from and filters.date_to and filters.date_from > filters.date_to:
            raise ValidationFailed("date_from cannot be after date_to")
        return self.events.search_upcoming(filters, now=self.clock())

    # --- rules ---------------------------------------------------------------

    def _ensure_in_future(self, starts_at: datetime) -> None:
        if starts_at <= self.clock():
            raise ValidationFailed("Event date must be in the future")

    def _ensure_code_is_free(self, code: str, ignore_event_id: int | None = None) -> None:
        existing = self.events.find_by_code(code)
        if existing and existing.id != ignore_event_id:
            raise Conflict(self._duplicate_code_message(code))

    @staticmethod
    def _duplicate_code_message(code: str) -> str:
        return f"Event code '{code}' already exists"
