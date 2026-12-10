"""GET /api/admin/stats: tickets sold and revenue, for the admin dashboard."""

from decimal import Decimal

from tests.factories import insert_booking, insert_event


def stats(client, headers):
    return client.get("/api/admin/stats", headers=headers)


def test_stats_require_an_admin(client, user_headers):
    assert client.get("/api/admin/stats").status_code == 401
    assert stats(client, user_headers).status_code == 403


def test_totals_count_only_confirmed_bookings(client, db_session, admin_headers, user_headers):
    rock = insert_event(db_session, code="ROCK", name="Rock Night", price=Decimal("500"))
    insert_booking(db_session, user_email="user@example.com", event=rock, tickets=2)
    insert_booking(
        db_session, user_email="user@example.com", event=rock, tickets=4, status="cancelled"
    )

    body = stats(client, admin_headers).json()

    assert body["totals"] == {"events": 1, "bookings": 1, "tickets_sold": 2, "revenue": 1000}


def test_each_event_shows_its_own_sales(client, db_session, admin_headers, user_headers):
    rock = insert_event(db_session, code="ROCK", name="Rock Night", price=Decimal("500"))
    talk = insert_event(db_session, code="TALK", name="Tech Talk", price=Decimal("100"))
    insert_booking(db_session, user_email="user@example.com", event=rock, tickets=2)
    insert_booking(db_session, user_email="user@example.com", event=talk, tickets=3)
    insert_booking(db_session, user_email="user@example.com", event=talk, tickets=1)

    events = {e["code"]: e for e in stats(client, admin_headers).json()["events"]}

    assert events["ROCK"]["tickets_sold"] == 2
    assert events["ROCK"]["revenue"] == 1000
    assert events["TALK"]["tickets_sold"] == 4
    assert events["TALK"]["revenue"] == 400


def test_events_with_no_sales_are_listed_with_zeros(client, db_session, admin_headers):
    insert_event(db_session, code="QUIET", name="Quiet Evening")

    events = stats(client, admin_headers).json()["events"]

    assert events == [
        {
            "id": events[0]["id"],
            "code": "QUIET",
            "name": "Quiet Evening",
            "category": "concert",
            "tickets_sold": 0,
            "revenue": 0,
            "capacity": 100,
            "seats_available": 100,
        }
    ]


def test_events_are_ordered_by_revenue_highest_first(
    client, db_session, admin_headers, user_headers
):
    small = insert_event(db_session, code="SMALL", price=Decimal("100"))
    big = insert_event(db_session, code="BIG", price=Decimal("900"))
    insert_event(db_session, code="NONE")
    insert_booking(db_session, user_email="user@example.com", event=small, tickets=1)
    insert_booking(db_session, user_email="user@example.com", event=big, tickets=1)

    codes = [e["code"] for e in stats(client, admin_headers).json()["events"]]

    assert codes == ["BIG", "SMALL", "NONE"]
