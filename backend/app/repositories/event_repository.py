"""Data access for events. The only place that queries the events table."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Event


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
