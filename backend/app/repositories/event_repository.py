"""Data access for events. The only place that queries the events table."""

from datetime import datetime, time, timedelta

from sqlalchemy import Select, or_, select, update
from sqlalchemy.orm import Session

from app.models import Event
from app.schemas import EventSearch


def _contains(text: str) -> str:
    """Pattern for a case-insensitive 'contains' match, with LIKE wildcards escaped."""
    escaped = text.strip().replace("\\", "\\\\").replace("%", r"\%").replace("_", r"\_")
    return f"%{escaped}%"


class EventRepository:
    def __init__(self, session: Session):
        self.session = session

    def find_by_id(self, event_id: int) -> Event | None:
        return self.session.get(Event, event_id)

    def find_by_code(self, code: str) -> Event | None:
        return self.session.scalar(select(Event).where(Event.code == code))

    def add(self, event: Event) -> Event:
        self.session.add(event)
        self.session.commit()
        self.session.refresh(event)
        return event

    def save(self, event: Event) -> Event:
        self.session.commit()
        self.session.refresh(event)
        return event

    def delete(self, event: Event) -> None:
        self.session.delete(event)
        self.session.commit()

    def add_seats(self, event_id: int, seats: int) -> Event | None:
        """Increase seats in a single SQL UPDATE, so a booking running at the same
        moment can't overwrite the change (no read-modify-write race)."""
        event = self.session.scalar(
            update(Event)
            .where(Event.id == event_id)
            .values(
                seats_available=Event.seats_available + seats,
                capacity=Event.capacity + seats,
            )
            .returning(Event)
            .execution_options(populate_existing=True)
        )
        self.session.commit()
        return event

    def try_reserve_seats(self, event_id: int, tickets: int, now: datetime) -> Event | None:
        """Take seats in ONE conditional UPDATE. Does not commit.

        The WHERE clause re-checks "enough seats" and "not started" inside the
        database. PostgreSQL locks the row, so when many requests race for the
        last seats each one sees the previous one's result: no overselling.
        Returns the updated event, or None if the conditions were not met.
        """
        return self.session.scalar(
            update(Event)
            .where(
                Event.id == event_id,
                Event.seats_available >= tickets,
                Event.starts_at > now,
            )
            .values(seats_available=Event.seats_available - tickets)
            .returning(Event)
            .execution_options(populate_existing=True)
        )

    def release_seats(self, event_id: int, tickets: int) -> None:
        """Give seats back (on cancellation). Does not commit."""
        self.session.execute(
            update(Event)
            .where(Event.id == event_id)
            .values(seats_available=Event.seats_available + tickets)
        )

    def search_upcoming(self, filters: EventSearch, now: datetime) -> list[Event]:
        query = select(Event).where(Event.starts_at > now)
        query = self._apply_filters(query, filters, now.tzinfo)
        return list(self.session.scalars(query.order_by(Event.starts_at, Event.id)))

    @staticmethod
    def _apply_filters(query: Select, filters: EventSearch, tz) -> Select:
        if filters.q and filters.q.strip():
            pattern = _contains(filters.q)
            query = query.where(
                or_(
                    Event.name.ilike(pattern),
                    Event.venue.ilike(pattern),
                    Event.category.ilike(pattern),
                )
            )
        if filters.name and filters.name.strip():
            query = query.where(Event.name.ilike(_contains(filters.name)))
        if filters.venue and filters.venue.strip():
            query = query.where(Event.venue.ilike(_contains(filters.venue)))
        if filters.category:
            query = query.where(Event.category == filters.category)
        if filters.min_price is not None:
            query = query.where(Event.price >= filters.min_price)
        if filters.max_price is not None:
            query = query.where(Event.price <= filters.max_price)
        if filters.date_from:
            query = query.where(Event.starts_at >= datetime.combine(filters.date_from, time(), tz))
        if filters.date_to:
            # Inclusive of the whole day: everything before midnight of the next day.
            end = datetime.combine(filters.date_to + timedelta(days=1), time(), tz)
            query = query.where(Event.starts_at < end)
        return query
