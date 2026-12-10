"""Data access for bookings."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Booking


class BookingRepository:
    def __init__(self, session: Session):
        self.session = session

    def add(self, booking: Booking) -> None:
        self.session.add(booking)

    def find_by_id_for_update(self, booking_id: int) -> Booking | None:
        """Load a booking and lock its row until commit, so two cancel requests
        for the same booking are handled one after the other."""
        return self.session.scalar(
            select(Booking)
            .where(Booking.id == booking_id)
            .with_for_update(of=Booking)
            .execution_options(populate_existing=True)
        )

    def list_for_user(self, user_id: int) -> list[Booking]:
        query = (
            select(Booking)
            .where(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc(), Booking.id.desc())
        )
        return list(self.session.scalars(query))

    def commit(self) -> None:
        self.session.commit()

    def rollback(self) -> None:
        self.session.rollback()

    def refresh(self, booking: Booking) -> None:
        self.session.refresh(booking)
