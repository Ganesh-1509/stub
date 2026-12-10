# Test report

Generated 2026-12-10 19:06 UTC on Windows 11, Python 3.13, Node v26.13.1, PostgreSQL 18, agent-browser 0.45.0.

## Backend (pytest + coverage)

Command (from the repo root): `backend/.venv/Scripts/python -m pytest backend --cov=app --cov-report=term-missing -v`

```
============================= test session starts =============================
platform win32 -- Python 3.13.17, pytest-8.4.2, pluggy-1.7.0 -- event-booking\backend\.venv\Scripts\python.exe
rootdir: event-booking/backend
configfile: pyproject.toml
testpaths: tests
plugins: anyio-4.16.0, cov-7.0.0, tdd-guard-pytest-0.1.2
collecting ... collected 100 items

tests/test_auth_login.py::test_login_returns_a_bearer_token_for_the_user PASSED [  1%]
tests/test_auth_login.py::test_login_also_returns_the_user_profile PASSED [  2%]
tests/test_auth_login.py::test_login_email_is_case_insensitive PASSED    [  3%]
tests/test_auth_login.py::test_login_with_wrong_password_is_rejected PASSED [  4%]
tests/test_auth_login.py::test_login_with_unknown_email_gives_the_same_error PASSED [  5%]
tests/test_auth_register.py::test_register_creates_user_and_returns_it_without_password PASSED [  6%]
tests/test_auth_register.py::test_register_stores_a_hashed_password_not_the_plain_one PASSED [  7%]
tests/test_auth_register.py::test_register_with_existing_email_is_rejected PASSED [  8%]
tests/test_auth_register.py::test_email_is_treated_case_insensitively PASSED [  9%]
tests/test_auth_register.py::test_register_with_invalid_email_is_rejected PASSED [ 10%]
tests/test_auth_register.py::test_register_with_short_password_is_rejected PASSED [ 11%]
tests/test_auth_register.py::test_register_with_blank_name_is_rejected PASSED [ 12%]
tests/test_auth_register.py::test_register_cannot_choose_to_be_admin PASSED [ 13%]
tests/test_bookings_book.py::test_booking_requires_login PASSED          [ 14%]
tests/test_bookings_book.py::test_booking_creates_a_confirmed_booking_with_total_price PASSED [ 15%]
tests/test_bookings_book.py::test_booking_reduces_seats_available PASSED [ 16%]
tests/test_bookings_book.py::test_can_book_exactly_the_remaining_seats PASSED [ 17%]
tests/test_bookings_book.py::test_total_price_uses_the_price_at_booking_time PASSED [ 18%]
tests/test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[0] PASSED [ 19%]
tests/test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[-1] PASSED [ 20%]
tests/test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[2.5] PASSED [ 21%]
tests/test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[two] PASSED [ 22%]
tests/test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[None] PASSED [ 23%]
tests/test_bookings_book.py::test_cannot_book_more_tickets_than_seats_available PASSED [ 24%]
tests/test_bookings_book.py::test_cannot_book_a_sold_out_event PASSED    [ 25%]
tests/test_bookings_book.py::test_cannot_book_an_event_that_has_started PASSED [ 26%]
tests/test_bookings_book.py::test_booking_a_missing_event_returns_404 PASSED [ 27%]
tests/test_bookings_book.py::test_concurrent_bookings_never_oversell PASSED [ 28%]
tests/test_bookings_mine_and_cancel.py::test_my_bookings_requires_login PASSED [ 29%]
tests/test_bookings_mine_and_cancel.py::test_my_bookings_lists_only_my_bookings_newest_first PASSED [ 30%]
tests/test_bookings_mine_and_cancel.py::test_my_bookings_shows_whether_each_can_be_cancelled PASSED [ 31%]
tests/test_bookings_mine_and_cancel.py::test_cancelling_marks_the_booking_cancelled_and_returns_seats PASSED [ 32%]
tests/test_bookings_mine_and_cancel.py::test_cancelled_bookings_stay_in_my_history PASSED [ 33%]
tests/test_bookings_mine_and_cancel.py::test_only_the_booker_can_cancel PASSED [ 34%]
tests/test_bookings_mine_and_cancel.py::test_a_booking_cannot_be_cancelled_twice PASSED [ 35%]
tests/test_bookings_mine_and_cancel.py::test_cannot_cancel_after_the_event_has_started PASSED [ 36%]
tests/test_bookings_mine_and_cancel.py::test_cancelling_a_missing_booking_returns_404 PASSED [ 37%]
tests/test_bookings_mine_and_cancel.py::test_cancel_requires_login PASSED [ 38%]
tests/test_bookings_mine_and_cancel.py::test_deleting_an_event_removes_its_bookings PASSED [ 39%]
tests/test_cli.py::test_create_admin_creates_a_user_with_the_admin_role PASSED [ 40%]
tests/test_cli.py::test_create_admin_promotes_an_existing_user PASSED    [ 41%]
tests/test_cli.py::test_seed_creates_upcoming_demo_events_across_categories PASSED [ 42%]
tests/test_cli.py::test_seeding_twice_does_not_duplicate_events PASSED   [ 43%]
tests/test_cli.py::test_demo_events_start_at_evening_or_daytime_hours_in_india PASSED [ 44%]
tests/test_events_create.py::test_admin_can_create_an_event PASSED       [ 45%]
tests/test_events_create.py::test_creating_an_event_requires_a_token PASSED [ 46%]
tests/test_events_create.py::test_an_invalid_token_is_rejected PASSED    [ 47%]
tests/test_events_create.py::test_regular_user_cannot_create_an_event PASSED [ 48%]
tests/test_events_create.py::test_event_code_must_be_unique PASSED       [ 49%]
tests/test_events_create.py::test_event_code_uniqueness_ignores_case_and_spaces PASSED [ 50%]
tests/test_events_create.py::test_event_in_the_past_is_rejected PASSED   [ 51%]
tests/test_events_create.py::test_unknown_category_is_rejected PASSED    [ 52%]
tests/test_events_create.py::test_negative_price_is_rejected PASSED      [ 53%]
tests/test_events_create.py::test_negative_seats_are_rejected PASSED     [ 54%]
tests/test_events_create.py::test_validation_errors_have_a_readable_message PASSED [ 55%]
tests/test_events_create.py::test_token_of_a_deleted_user_is_rejected PASSED [ 56%]
tests/test_events_list_and_search.py::test_listing_events_requires_login PASSED [ 57%]
tests/test_events_list_and_search.py::test_lists_only_upcoming_events_soonest_first PASSED [ 58%]
tests/test_events_list_and_search.py::test_sold_out_events_are_listed_but_not_bookable PASSED [ 59%]
tests/test_events_list_and_search.py::test_search_requires_login PASSED  [ 60%]
tests/test_events_list_and_search.py::test_search_without_filters_returns_all_upcoming PASSED [ 61%]
tests/test_events_list_and_search.py::test_search_by_name_is_partial_and_case_insensitive PASSED [ 62%]
tests/test_events_list_and_search.py::test_search_by_venue PASSED        [ 63%]
tests/test_events_list_and_search.py::test_search_by_category PASSED     [ 64%]
tests/test_events_list_and_search.py::test_free_text_query_matches_name_venue_or_category PASSED [ 65%]
tests/test_events_list_and_search.py::test_search_by_price_range_is_inclusive PASSED [ 66%]
tests/test_events_list_and_search.py::test_search_by_date_range_includes_whole_days PASSED [ 67%]
tests/test_events_list_and_search.py::test_filters_can_be_combined PASSED [ 68%]
tests/test_events_list_and_search.py::test_search_never_returns_past_events PASSED [ 69%]
tests/test_events_list_and_search.py::test_min_price_above_max_price_is_rejected PASSED [ 70%]
tests/test_events_list_and_search.py::test_date_from_after_date_to_is_rejected PASSED [ 71%]
tests/test_events_list_and_search.py::test_search_treats_percent_and_underscore_literally PASSED [ 72%]
tests/test_events_manage.py::test_any_logged_in_user_can_view_an_event PASSED [ 73%]
tests/test_events_manage.py::test_viewing_a_missing_event_returns_404 PASSED [ 74%]
tests/test_events_manage.py::test_admin_can_update_some_fields_and_keep_the_rest PASSED [ 75%]
tests/test_events_manage.py::test_regular_user_cannot_update_an_event PASSED [ 76%]
tests/test_events_manage.py::test_updating_to_another_events_code_is_rejected PASSED [ 77%]
tests/test_events_manage.py::test_an_event_can_keep_its_own_code_on_update PASSED [ 78%]
tests/test_events_manage.py::test_cannot_move_an_event_into_the_past PASSED [ 79%]
tests/test_events_manage.py::test_can_reschedule_to_a_future_date PASSED [ 80%]
tests/test_events_manage.py::test_updating_a_missing_event_returns_404 PASSED [ 81%]
tests/test_events_manage.py::test_admin_can_delete_an_event PASSED       [ 82%]
tests/test_events_manage.py::test_regular_user_cannot_delete_an_event PASSED [ 83%]
tests/test_events_manage.py::test_deleting_a_missing_event_returns_404 PASSED [ 84%]
tests/test_events_manage.py::test_admin_can_add_seats PASSED             [ 85%]
tests/test_events_manage.py::test_adding_seats_reopens_a_sold_out_event PASSED [ 86%]
tests/test_events_manage.py::test_regular_user_cannot_add_seats PASSED   [ 87%]
tests/test_events_manage.py::test_seats_to_add_must_be_a_positive_whole_number PASSED [ 88%]
tests/test_events_manage.py::test_cannot_add_seats_to_a_past_event PASSED [ 89%]
tests/test_events_manage.py::test_adding_seats_to_a_missing_event_returns_404 PASSED [ 90%]
tests/test_race_conditions.py::test_concurrent_duplicate_registration_becomes_a_conflict PASSED [ 91%]
tests/test_race_conditions.py::test_concurrent_duplicate_event_code_on_create_becomes_a_conflict PASSED [ 92%]
tests/test_race_conditions.py::test_concurrent_duplicate_event_code_on_update_becomes_a_conflict PASSED [ 93%]
tests/test_security.py::test_hashed_password_is_not_the_plain_password PASSED [ 94%]
tests/test_security.py::test_correct_password_verifies_against_its_hash PASSED [ 95%]
tests/test_security.py::test_wrong_password_does_not_verify PASSED       [ 96%]
tests/test_security.py::test_token_round_trip_returns_user_id_and_role PASSED [ 97%]
tests/test_security.py::test_token_signed_with_another_secret_is_rejected PASSED [ 98%]
tests/test_security.py::test_expired_token_is_rejected PASSED            [ 99%]
tests/test_security.py::test_garbage_token_is_rejected PASSED            [100%]

=============================== tests coverage ================================
______________ coverage: platform win32, python 3.13.17-final-0 _______________

Name                                     Stmts   Miss  Cover   Missing
----------------------------------------------------------------------
app\__init__.py                              0      0   100%
app\cli.py                                  48     15    69%   214-232, 236
app\config.py                               13      0   100%
app\database.py                             10      2    80%   21-22
app\dependencies.py                         44      0   100%
app\errors.py                               15      0   100%
app\main.py                                 26      0   100%
app\models.py                               66      0   100%
app\repositories\__init__.py                 0      0   100%
app\repositories\booking_repository.py      19      0   100%
app\repositories\event_repository.py        60      0   100%
app\repositories\user_repository.py         15      0   100%
app\routers\__init__.py                      0      0   100%
app\routers\auth.py                         11      0   100%
app\routers\bookings.py                     10      0   100%
app\routers\events.py                       30      0   100%
app\schemas.py                              85      0   100%
app\security.py                             26      0   100%
app\services\__init__.py                     0      0   100%
app\services\auth_service.py                29      0   100%
app\services\booking_service.py             59      0   100%
app\services\event_service.py               66      0   100%
----------------------------------------------------------------------
TOTAL                                      632     17    97%
============================= 100 passed in 5.73s =============================
```

## Frontend (Vitest + Testing Library)

Command: `npm --prefix frontend test`

```

 RUN  v5.1.2 event-booking/frontend

 ✓ src/lib/calendar.test.js > buildIcs > creates a calendar entry starting at the event time in UTC 2ms
 ✓ src/lib/calendar.test.js > buildIcs > assumes the event lasts three hours 0ms
 ✓ src/lib/filters.test.js > filters <-> URL > reads known filters from the query string 2ms
 ✓ src/lib/filters.test.js > filters <-> URL > writes only the filters that are set, trimmed 1ms
 ✓ src/lib/filters.test.js > filters <-> URL > counts filters other than the free-text search 0ms
 ✓ src/lib/format.test.js > formatPrice > shows free events as "Free" 2ms
 ✓ src/lib/format.test.js > formatPrice > formats rupees with Indian digit grouping and no paise for whole amounts 1ms
 ✓ src/lib/format.test.js > formatPrice > keeps paise when there are any 0ms
 ✓ src/lib/format.test.js > availability > says an event that has started can no longer be booked 2ms
 ✓ src/lib/format.test.js > availability > says sold out when no seats are left 0ms
 ✓ src/lib/format.test.js > availability > warns when only a few seats are left 0ms
 ✓ src/lib/format.test.js > availability > treats under 5% of a big venue as a few seats 0ms
 ✓ src/lib/format.test.js > availability > otherwise shows how many seats are left 0ms
 ✓ src/lib/format.test.js > availability > reports how full the event is, as a percentage 0ms
 ✓ src/lib/format.test.js > maxTickets > is capped at 10 per booking 0ms
 ✓ src/lib/format.test.js > maxTickets > is the seats left when fewer than 10 remain 0ms
 ✓ src/lib/theme.test.js > categoryTone > gives concerts the rose tone 2ms
 ✓ src/lib/theme.test.js > categoryTone > gives every category its own tone, so categories are told apart at a glance 0ms
 ✓ src/lib/theme.test.js > categoryTone > falls back to a neutral tone for a category it does not know 0ms
 ✓ src/components/EventCard.test.jsx > EventCard > shows the event name, venue and price 93ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > starts at one ticket with the total shown 99ms
stderr | src/components/Layout.test.jsx > Layout mobile menu > closes after choosing a page from it
You provided the `viewTransition` option to a router update, but you do not appear to be running in a DOM environment as `window.startViewTransition` is not available.

 ✓ src/components/EventCard.test.jsx > EventCard > lets the user book a bookable event 47ms
 ✓ src/components/EventCard.test.jsx > EventCard > disables booking when the event is sold out 8ms
 ✓ src/components/EventCard.test.jsx > EventCard > disables booking when the event has started 5ms
 ✓ src/components/EventCard.test.jsx > EventCard > warns when only a few seats are left 4ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows only upcoming bookings first, with a ticket summary 116ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > moves past and cancelled bookings to their own view 59ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > lists upcoming events with a count 142ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > updates the total as tickets are added 64ms
 ✓ src/components/Layout.test.jsx > Layout mobile menu > closes after choosing a page from it 205ms
 ✓ src/components/Layout.test.jsx > Layout mobile menu > closes when the page changes by any other link, such as the logo 135ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > searches by category when a category chip is pressed 112ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > reads filters from the URL, so a shared search link works 27ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > offers to clear a search that finds nothing 62ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > cannot go above the seats left 108ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > asks before cancelling, and keeping the booking sends nothing 105ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > adds seats inline and shows the new count 316ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > books the chosen number of tickets and confirms 107ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > shows the reason when the booking is refused 48ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > closes on Escape 27ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > cancels after confirmation and moves the booking out of upcoming 121ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows the reason when a cancel is refused 111ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > deletes an event only after confirmation 124ms
stderr | src/pages/AuthPage.test.jsx > AuthPage > logs in and keeps the session
No routes matched location "/" 

 ✓ src/pages/AuthPage.test.jsx > AuthPage > logs in and keeps the session 558ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > books tickets and shows the new seat count on the card 282ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > shows the API error when the event list cannot load 28ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > shows a duplicate event code under the code field 478ms
 ✓ src/pages/AuthPage.test.jsx > AuthPage > shows the API message when the password is wrong 444ms
stderr | src/pages/AuthPage.test.jsx > AuthPage > registers, then logs straight in
No routes matched location "/" 

 ✓ src/pages/AuthPage.test.jsx > AuthPage > registers, then logs straight in 646ms
 ✓ src/pages/AuthPage.test.jsx > AuthPage > shows why registration was refused 675ms

 Test Files  11 passed (11)
      Tests  50 passed (50)
   Start at  00:37:00
   Duration  4.39s (environment 54%, tests 25%, setup 14%, import 5%, transform 1%)

```

## End to end (agent-browser, real Chrome)

Command (both servers running): `bash e2e/booking-flow.sh`

```

== 1. Logged-out visitors see the landing page
[agent-browser] launched browser
✓ Stub: event tickets for concerts, matches and talks
  http://localhost:5173/
http://localhost:5173/home/index.html
Event tickets across India

== 2. Register a new account
✓ Stub · Event tickets
  http://localhost:5173/register
✓ Done
✓ Done
✓ Done
✓ Done
events coming up

== 2b. Moving between pages runs a view transition
✓ Done
Your tickets
view transitions run: 1
✓ Done
events coming up

== 3. Book 2 tickets for Arijit Singh Live
✓ Done
Up to 10 per booking
✓ Done
✓ Done
You're going to Arijit Singh Live

== 4. Cancel it from My bookings
✓ Done
2 tickets for 1 upcoming event.
✓ Done
Release 2 seats?
✓ Done
Cancelled. 2 seats released.
No upcoming tickets

== 5. Admin can open Manage events
✓ Done
✓ Stub · Event tickets
  http://localhost:5173/login
✓ Done
✓ Done
✓ Done
events coming up
✓ Stub · Event tickets
  http://localhost:5173/admin
seats on sale

== No uncaught page errors

PASS: landing, register, book, cancel and admin all work (e2e-1796929626@example.com)
```
