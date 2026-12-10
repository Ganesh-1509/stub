"""Read-only sales figures for the admin dashboard."""

from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.models import Booking, BookingStatus, Event


class StatsRepository:
    def __init__(self, session: Session):
        self.session = session

    def sales_per_event(self):
        """One row per event: its confirmed tickets and revenue (zero when nothing is sold).

        A LEFT JOIN on confirmed bookings keeps events with no sales in the list.
        """
        tickets = func.coalesce(func.sum(Booking.tickets), 0).label("tickets_sold")
        revenue = func.coalesce(func.sum(Booking.total_price), 0).label("revenue")
        bookings = func.count(Booking.id).label("bookings")
        query = (
            select(Event, tickets, revenue, bookings)
            .outerjoin(
                Booking,
                and_(Booking.event_id == Event.id, Booking.status == BookingStatus.CONFIRMED),
            )
            .group_by(Event.id)
            .order_by(revenue.desc(), Event.id)
        )
        return self.session.execute(query).all()
