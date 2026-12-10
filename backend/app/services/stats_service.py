"""Sales overview for admins."""

from app.repositories.stats_repository import StatsRepository


class StatsService:
    def __init__(self, stats: StatsRepository):
        self.stats = stats

    def sales(self) -> dict:
        rows = self.stats.sales_per_event()
        events = [
            {
                "id": event.id,
                "code": event.code,
                "name": event.name,
                "category": event.category,
                "tickets_sold": int(tickets_sold),
                "revenue": revenue,
                "capacity": event.capacity,
                "seats_available": event.seats_available,
            }
            for event, tickets_sold, revenue, _ in rows
        ]
        totals = {
            "events": len(rows),
            "bookings": sum(bookings for *_, bookings in rows),
            "tickets_sold": sum(e["tickets_sold"] for e in events),
            "revenue": sum(e["revenue"] for e in events),
        }
        return {"totals": totals, "events": events}
