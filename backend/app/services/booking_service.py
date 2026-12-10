"""Business rules for booking and cancelling tickets."""

from collections.abc import Callable
from datetime import datetime

from app.errors import Conflict, NotFound, PermissionDenied, ValidationFailed
from app.models import Booking, BookingStatus, Event, User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.schemas import BookingRequest
from app.services.event_service import utc_now

EVENT_STARTED = "Event has already started"


class BookingService:
    def __init__(
        self,
        bookings: BookingRepository,
        events: EventRepository,
        clock: Callable[[], datetime] = utc_now,
    ):
        self.bookings = bookings
        self.events = events
        self.clock = clock

    def book(self, user: User, event_id: int, request: BookingRequest) -> Booking:
        if self.events.find_by_id(event_id) is None:
            raise NotFound("Event not found")

        # Reserve seats and record the booking in the same transaction:
        # either both happen or neither does.
        event = self.events.try_reserve_seats(event_id, request.tickets, now=self.clock())
        if event is None:
            self.bookings.rollback()
            raise ValidationFailed(self._why_booking_failed(event_id, request.tickets))

        booking = Booking(
            user_id=user.id,
            event_id=event.id,
            tickets=request.tickets,
            unit_price=event.price,
            total_price=event.price * request.tickets,
            status=BookingStatus.CONFIRMED,
        )
        self.bookings.add(booking)
        self.bookings.commit()
        self.bookings.refresh(booking)
        return booking

    def list_for_user(self, user: User) -> list[Booking]:
        return self.bookings.list_for_user(user.id)

    def cancel(self, user: User, booking_id: int) -> Booking:
        booking = self.bookings.find_by_id_for_update(booking_id)
        try:
            self._ensure_can_cancel(user, booking)
        except Exception:
            self.bookings.rollback()  # release the row lock
            raise

        booking.status = BookingStatus.CANCELLED
        booking.cancelled_at = self.clock()
        self.events.release_seats(booking.event_id, booking.tickets)
        self.bookings.commit()
        self.bookings.refresh(booking)
        return booking

    # --- rules ---------------------------------------------------------------

    def _ensure_can_cancel(self, user: User, booking: Booking | None) -> None:
        if booking is None:
            raise NotFound("Booking not found")
        if booking.user_id != user.id:
            raise PermissionDenied("You can only cancel your own bookings")
        if booking.status == BookingStatus.CANCELLED:
            raise Conflict("Booking is already cancelled")
        if booking.event.starts_at <= self.clock():
            raise ValidationFailed(EVENT_STARTED)

    def _why_booking_failed(self, event_id: int, tickets: int) -> str:
        """Explain a rejected booking using the event's current state."""
        event: Event = self.events.find_by_id(event_id)
        self.events.session.refresh(event)
        if event.starts_at <= self.clock():
            return EVENT_STARTED
        if event.seats_available == 0:
            return "This event is sold out"
        noun = "seat" if event.seats_available == 1 else "seats"
        return f"Only {event.seats_available} {noun} left for this event"
