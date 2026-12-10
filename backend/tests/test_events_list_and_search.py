"""GET /api/events and GET /api/events/search"""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest

from tests.factories import days_from_now, insert_event


def codes(response) -> list[str]:
    return [event["code"] for event in response.json()]


# --- Listing ------------------------------------------------------------------


def test_listing_events_requires_login(client):
    assert client.get("/api/events").status_code == 401


def test_lists_only_upcoming_events_soonest_first(client, db_session, user_headers):
    insert_event(db_session, code="LATER", starts_at=days_from_now(20))
    insert_event(db_session, code="PAST", starts_at=days_from_now(-1))
    insert_event(db_session, code="SOON", starts_at=days_from_now(2))

    response = client.get("/api/events", headers=user_headers)

    assert response.status_code == 200
    assert codes(response) == ["SOON", "LATER"]


def test_sold_out_events_are_listed_but_not_bookable(client, db_session, user_headers):
    insert_event(db_session, code="FULL", seats_available=0)

    event = client.get("/api/events", headers=user_headers).json()[0]

    assert event["seats_available"] == 0
    assert event["is_bookable"] is False


# --- Search -------------------------------------------------------------------


@pytest.fixture
def catalogue(db_session):
    insert_event(
        db_session,
        code="ROCK",
        name="Rock Night",
        venue="Stadium Arena",
        category="concert",
        price=Decimal("50"),
        starts_at=days_from_now(5),
    )
    insert_event(
        db_session,
        code="PYCON",
        name="PyCon India",
        venue="Convention Centre",
        category="conference",
        price=Decimal("120"),
        starts_at=days_from_now(15),
    )
    insert_event(
        db_session,
        code="DERBY",
        name="City Derby",
        venue="Stadium Arena",
        category="sports",
        price=Decimal("30"),
        starts_at=days_from_now(25),
    )


def search(client, headers, **params):
    return client.get("/api/events/search", params=params, headers=headers)


def test_search_requires_login(client):
    assert client.get("/api/events/search").status_code == 401


def test_search_without_filters_returns_all_upcoming(client, user_headers, catalogue):
    assert codes(search(client, user_headers)) == ["ROCK", "PYCON", "DERBY"]


def test_search_by_name_is_partial_and_case_insensitive(client, user_headers, catalogue):
    assert codes(search(client, user_headers, name="pycon")) == ["PYCON"]


def test_search_by_venue(client, user_headers, catalogue):
    assert codes(search(client, user_headers, venue="stadium")) == ["ROCK", "DERBY"]


def test_search_by_category(client, user_headers, catalogue):
    assert codes(search(client, user_headers, category="sports")) == ["DERBY"]


def test_free_text_query_matches_name_venue_or_category(client, user_headers, catalogue):
    assert codes(search(client, user_headers, q="convention")) == ["PYCON"]
    assert codes(search(client, user_headers, q="derby")) == ["DERBY"]
    assert codes(search(client, user_headers, q="CONCERT")) == ["ROCK"]


def test_search_by_price_range_is_inclusive(client, user_headers, catalogue):
    assert codes(search(client, user_headers, min_price=30, max_price=50)) == ["ROCK", "DERBY"]


def test_search_by_date_range_includes_whole_days(client, user_headers, catalogue):
    start = (datetime.now(UTC) + timedelta(days=10)).date().isoformat()
    end = (datetime.now(UTC) + timedelta(days=25)).date().isoformat()

    assert codes(search(client, user_headers, date_from=start, date_to=end)) == ["PYCON", "DERBY"]


def test_filters_can_be_combined(client, user_headers, catalogue):
    response = search(client, user_headers, venue="stadium", max_price=40)

    assert codes(response) == ["DERBY"]


def test_search_never_returns_past_events(client, db_session, user_headers):
    insert_event(db_session, code="OLD", name="Rock Night", starts_at=days_from_now(-3))

    assert codes(search(client, user_headers, name="rock")) == []


def test_min_price_above_max_price_is_rejected(client, user_headers):
    response = search(client, user_headers, min_price=100, max_price=10)

    assert response.status_code == 400
    assert response.json()["detail"] == "min_price cannot be greater than max_price"


def test_date_from_after_date_to_is_rejected(client, user_headers):
    response = search(client, user_headers, date_from="2030-05-10", date_to="2030-05-01")

    assert response.status_code == 400
    assert response.json()["detail"] == "date_from cannot be after date_to"


def test_search_treats_percent_and_underscore_literally(client, db_session, user_headers):
    insert_event(db_session, code="A", name="100% Comedy")
    insert_event(db_session, code="B", name="1000 Comedy")

    assert codes(search(client, user_headers, name="100%")) == ["A"]
