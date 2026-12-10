# Test report

Generated 2026-12-10 22:55 UTC on Windows 11, Python 3.13, Node v26.13.1, agent-browser 0.45.0.

## Backend (pytest + coverage)

Command (from the repo root): `backend/.venv/Scripts/python -m pytest backend --cov=app --cov-report=term-missing -vv`

```
============================= test session starts =============================
platform win32 -- Python 3.13.17, pytest-8.4.2, pluggy-1.7.0 -- event-booking\backend\.venv\Scripts\python.exe
rootdir: event-booking\backend
configfile: pytest.ini
plugins: anyio-4.16.0, cov-7.0.0, tdd-guard-pytest-0.1.2
collecting ... collected 119 items

backend\tests\test_admin_stats.py::test_stats_require_an_admin PASSED    [  0%]
backend\tests\test_admin_stats.py::test_totals_count_only_confirmed_bookings PASSED [  1%]
backend\tests\test_admin_stats.py::test_each_event_shows_its_own_sales PASSED [  2%]
backend\tests\test_admin_stats.py::test_events_with_no_sales_are_listed_with_zeros PASSED [  3%]
backend\tests\test_admin_stats.py::test_events_are_ordered_by_revenue_highest_first PASSED [  4%]
backend\tests\test_auth_login.py::test_login_returns_a_bearer_token_for_the_user PASSED [  5%]
backend\tests\test_auth_login.py::test_login_also_returns_the_user_profile PASSED [  5%]
backend\tests\test_auth_login.py::test_login_email_is_case_insensitive PASSED [  6%]
backend\tests\test_auth_login.py::test_login_with_wrong_password_is_rejected PASSED [  7%]
backend\tests\test_auth_login.py::test_login_with_unknown_email_gives_the_same_error PASSED [  8%]
backend\tests\test_auth_register.py::test_register_creates_user_and_returns_it_without_password PASSED [  9%]
backend\tests\test_auth_register.py::test_register_stores_a_hashed_password_not_the_plain_one PASSED [ 10%]
backend\tests\test_auth_register.py::test_register_with_existing_email_is_rejected PASSED [ 10%]
backend\tests\test_auth_register.py::test_email_is_treated_case_insensitively PASSED [ 11%]
backend\tests\test_auth_register.py::test_register_with_invalid_email_is_rejected PASSED [ 12%]
backend\tests\test_auth_register.py::test_register_with_short_password_is_rejected PASSED [ 13%]
backend\tests\test_auth_register.py::test_register_with_blank_name_is_rejected PASSED [ 14%]
backend\tests\test_auth_register.py::test_register_cannot_choose_to_be_admin PASSED [ 15%]
backend\tests\test_bookings_book.py::test_booking_requires_login PASSED  [ 15%]
backend\tests\test_bookings_book.py::test_booking_creates_a_confirmed_booking_with_total_price PASSED [ 16%]
backend\tests\test_bookings_book.py::test_booking_reduces_seats_available PASSED [ 17%]
backend\tests\test_bookings_book.py::test_can_book_exactly_the_remaining_seats PASSED [ 18%]
backend\tests\test_bookings_book.py::test_total_price_uses_the_price_at_booking_time PASSED [ 19%]
backend\tests\test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[0] PASSED [ 20%]
backend\tests\test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[-1] PASSED [ 21%]
backend\tests\test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[2.5] PASSED [ 21%]
backend\tests\test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[two] PASSED [ 22%]
backend\tests\test_bookings_book.py::test_invalid_ticket_counts_are_rejected_and_seats_unchanged[None] PASSED [ 23%]
backend\tests\test_bookings_book.py::test_cannot_book_more_tickets_than_seats_available PASSED [ 24%]
backend\tests\test_bookings_book.py::test_cannot_book_a_sold_out_event PASSED [ 25%]
backend\tests\test_bookings_book.py::test_cannot_book_an_event_that_has_started PASSED [ 26%]
backend\tests\test_bookings_book.py::test_booking_a_missing_event_returns_404 PASSED [ 26%]
backend\tests\test_bookings_book.py::test_concurrent_bookings_never_oversell PASSED [ 27%]
backend\tests\test_bookings_mine_and_cancel.py::test_my_bookings_requires_login PASSED [ 28%]
backend\tests\test_bookings_mine_and_cancel.py::test_my_bookings_lists_only_my_bookings_newest_first PASSED [ 29%]
backend\tests\test_bookings_mine_and_cancel.py::test_my_bookings_shows_whether_each_can_be_cancelled PASSED [ 30%]
backend\tests\test_bookings_mine_and_cancel.py::test_cancelling_marks_the_booking_cancelled_and_returns_seats PASSED [ 31%]
backend\tests\test_bookings_mine_and_cancel.py::test_cancelled_bookings_stay_in_my_history PASSED [ 31%]
backend\tests\test_bookings_mine_and_cancel.py::test_only_the_booker_can_cancel PASSED [ 32%]
backend\tests\test_bookings_mine_and_cancel.py::test_a_booking_cannot_be_cancelled_twice PASSED [ 33%]
backend\tests\test_bookings_mine_and_cancel.py::test_cannot_cancel_after_the_event_has_started PASSED [ 34%]
backend\tests\test_bookings_mine_and_cancel.py::test_cancelling_a_missing_booking_returns_404 PASSED [ 35%]
backend\tests\test_bookings_mine_and_cancel.py::test_cancel_requires_login PASSED [ 36%]
backend\tests\test_bookings_mine_and_cancel.py::test_deleting_an_event_removes_its_bookings PASSED [ 36%]
backend\tests\test_bookings_restore.py::test_restoring_a_cancelled_booking_confirms_it_and_takes_the_seats_again PASSED [ 37%]
backend\tests\test_bookings_restore.py::test_restore_keeps_the_original_price PASSED [ 38%]
backend\tests\test_bookings_restore.py::test_only_the_booker_can_restore PASSED [ 39%]
backend\tests\test_bookings_restore.py::test_a_confirmed_booking_cannot_be_restored PASSED [ 40%]
backend\tests\test_bookings_restore.py::test_restore_fails_when_the_seats_have_been_taken PASSED [ 41%]
backend\tests\test_bookings_restore.py::test_restore_fails_after_the_event_has_started PASSED [ 42%]
backend\tests\test_bookings_restore.py::test_restoring_a_missing_booking_returns_404 PASSED [ 42%]
backend\tests\test_bookings_restore.py::test_restore_requires_login PASSED [ 43%]
backend\tests\test_cli.py::test_create_admin_creates_a_user_with_the_admin_role PASSED [ 44%]
backend\tests\test_cli.py::test_create_admin_promotes_an_existing_user PASSED [ 45%]
backend\tests\test_cli.py::test_seed_creates_upcoming_demo_events_across_categories PASSED [ 46%]
backend\tests\test_cli.py::test_seeding_twice_does_not_duplicate_events PASSED [ 47%]
backend\tests\test_cli.py::test_demo_events_start_at_evening_or_daytime_hours_in_india PASSED [ 47%]
backend\tests\test_cli.py::test_seed_demo_users_creates_a_guest_and_an_admin PASSED [ 48%]
backend\tests\test_cli.py::test_seeding_demo_users_twice_resets_them_without_duplicates PASSED [ 49%]
backend\tests\test_config.py::test_plain_postgres_urls_get_the_psycopg_driver[postgresql://user:pw@db.example.com/app?sslmode=require] PASSED [ 50%]
backend\tests\test_config.py::test_plain_postgres_urls_get_the_psycopg_driver[postgres://user:pw@db.example.com/app?sslmode=require] PASSED [ 51%]
backend\tests\test_config.py::test_a_url_that_already_names_its_driver_is_kept PASSED [ 52%]
backend\tests\test_events_create.py::test_admin_can_create_an_event PASSED [ 52%]
backend\tests\test_events_create.py::test_creating_an_event_requires_a_token PASSED [ 53%]
backend\tests\test_events_create.py::test_an_invalid_token_is_rejected PASSED [ 54%]
backend\tests\test_events_create.py::test_regular_user_cannot_create_an_event PASSED [ 55%]
backend\tests\test_events_create.py::test_event_code_must_be_unique PASSED [ 56%]
backend\tests\test_events_create.py::test_event_code_uniqueness_ignores_case_and_spaces PASSED [ 57%]
backend\tests\test_events_create.py::test_event_in_the_past_is_rejected PASSED [ 57%]
backend\tests\test_events_create.py::test_unknown_category_is_rejected PASSED [ 58%]
backend\tests\test_events_create.py::test_negative_price_is_rejected PASSED [ 59%]
backend\tests\test_events_create.py::test_negative_seats_are_rejected PASSED [ 60%]
backend\tests\test_events_create.py::test_validation_errors_have_a_readable_message PASSED [ 61%]
backend\tests\test_events_create.py::test_token_of_a_deleted_user_is_rejected PASSED [ 62%]
backend\tests\test_events_list_and_search.py::test_listing_events_requires_login PASSED [ 63%]
backend\tests\test_events_list_and_search.py::test_lists_only_upcoming_events_soonest_first PASSED [ 63%]
backend\tests\test_events_list_and_search.py::test_sold_out_events_are_listed_but_not_bookable PASSED [ 64%]
backend\tests\test_events_list_and_search.py::test_search_requires_login PASSED [ 65%]
backend\tests\test_events_list_and_search.py::test_search_without_filters_returns_all_upcoming PASSED [ 66%]
backend\tests\test_events_list_and_search.py::test_search_by_name_is_partial_and_case_insensitive PASSED [ 67%]
backend\tests\test_events_list_and_search.py::test_search_by_venue PASSED [ 68%]
backend\tests\test_events_list_and_search.py::test_search_by_category PASSED [ 68%]
backend\tests\test_events_list_and_search.py::test_free_text_query_matches_name_venue_or_category PASSED [ 69%]
backend\tests\test_events_list_and_search.py::test_search_by_price_range_is_inclusive PASSED [ 70%]
backend\tests\test_events_list_and_search.py::test_search_by_date_range_includes_whole_days PASSED [ 71%]
backend\tests\test_events_list_and_search.py::test_filters_can_be_combined PASSED [ 72%]
backend\tests\test_events_list_and_search.py::test_search_never_returns_past_events PASSED [ 73%]
backend\tests\test_events_list_and_search.py::test_min_price_above_max_price_is_rejected PASSED [ 73%]
backend\tests\test_events_list_and_search.py::test_date_from_after_date_to_is_rejected PASSED [ 74%]
backend\tests\test_events_list_and_search.py::test_search_treats_percent_and_underscore_literally PASSED [ 75%]
backend\tests\test_events_manage.py::test_any_logged_in_user_can_view_an_event PASSED [ 76%]
backend\tests\test_events_manage.py::test_viewing_a_missing_event_returns_404 PASSED [ 77%]
backend\tests\test_events_manage.py::test_admin_can_update_some_fields_and_keep_the_rest PASSED [ 78%]
backend\tests\test_events_manage.py::test_regular_user_cannot_update_an_event PASSED [ 78%]
backend\tests\test_events_manage.py::test_updating_to_another_events_code_is_rejected PASSED [ 79%]
backend\tests\test_events_manage.py::test_an_event_can_keep_its_own_code_on_update PASSED [ 80%]
backend\tests\test_events_manage.py::test_cannot_move_an_event_into_the_past PASSED [ 81%]
backend\tests\test_events_manage.py::test_can_reschedule_to_a_future_date PASSED [ 82%]
backend\tests\test_events_manage.py::test_updating_a_missing_event_returns_404 PASSED [ 83%]
backend\tests\test_events_manage.py::test_admin_can_delete_an_event PASSED [ 84%]
backend\tests\test_events_manage.py::test_regular_user_cannot_delete_an_event PASSED [ 84%]
backend\tests\test_events_manage.py::test_deleting_a_missing_event_returns_404 PASSED [ 85%]
backend\tests\test_events_manage.py::test_admin_can_add_seats PASSED     [ 86%]
backend\tests\test_events_manage.py::test_adding_seats_reopens_a_sold_out_event PASSED [ 87%]
backend\tests\test_events_manage.py::test_regular_user_cannot_add_seats PASSED [ 88%]
backend\tests\test_events_manage.py::test_seats_to_add_must_be_a_positive_whole_number PASSED [ 89%]
backend\tests\test_events_manage.py::test_cannot_add_seats_to_a_past_event PASSED [ 89%]
backend\tests\test_events_manage.py::test_adding_seats_to_a_missing_event_returns_404 PASSED [ 90%]
backend\tests\test_health.py::test_health_says_ok_without_logging_in PASSED [ 91%]
backend\tests\test_race_conditions.py::test_concurrent_duplicate_registration_becomes_a_conflict PASSED [ 92%]
backend\tests\test_race_conditions.py::test_concurrent_duplicate_event_code_on_create_becomes_a_conflict PASSED [ 93%]
backend\tests\test_race_conditions.py::test_concurrent_duplicate_event_code_on_update_becomes_a_conflict PASSED [ 94%]
backend\tests\test_security.py::test_hashed_password_is_not_the_plain_password PASSED [ 94%]
backend\tests\test_security.py::test_correct_password_verifies_against_its_hash PASSED [ 95%]
backend\tests\test_security.py::test_wrong_password_does_not_verify PASSED [ 96%]
backend\tests\test_security.py::test_token_round_trip_returns_user_id_and_role PASSED [ 97%]
backend\tests\test_security.py::test_token_signed_with_another_secret_is_rejected PASSED [ 98%]
backend\tests\test_security.py::test_expired_token_is_rejected PASSED    [ 99%]
backend\tests\test_security.py::test_garbage_token_is_rejected PASSED    [100%]

=============================== tests coverage ================================
______________ coverage: platform win32, python 3.13.17-final-0 _______________

Name                                             Stmts   Miss  Cover   Missing
------------------------------------------------------------------------------
backend\app\__init__.py                              0      0   100%
backend\app\cli.py                                  66     19    71%   235-257, 261
backend\app\config.py                               21      0   100%
backend\app\database.py                             10      2    80%   21-22
backend\app\dependencies.py                         49      0   100%
backend\app\errors.py                               15      0   100%
backend\app\main.py                                 30      0   100%
backend\app\models.py                               66      0   100%
backend\app\repositories\__init__.py                 0      0   100%
backend\app\repositories\booking_repository.py      19      0   100%
backend\app\repositories\event_repository.py        60      0   100%
backend\app\repositories\stats_repository.py        12      0   100%
backend\app\repositories\user_repository.py         15      0   100%
backend\app\routers\__init__.py                      0      0   100%
backend\app\routers\admin.py                         7      0   100%
backend\app\routers\auth.py                         11      0   100%
backend\app\routers\bookings.py                     13      0   100%
backend\app\routers\events.py                       30      0   100%
backend\app\schemas.py                             102      0   100%
backend\app\security.py                             26      0   100%
backend\app\services\__init__.py                     0      0   100%
backend\app\services\auth_service.py                29      0   100%
backend\app\services\booking_service.py             82      0   100%
backend\app\services\event_service.py               66      0   100%
backend\app\services\stats_service.py                9      0   100%
------------------------------------------------------------------------------
TOTAL                                              738     21    97%
============================ 119 passed in 23.99s =============================
```

## Frontend (Vitest + Testing Library)

Command: `npm --prefix frontend test -- --reporter=verbose`

```

> event-booking-frontend@1.0.0 test
> vitest run --reporter=verbose


 RUN  v5.1.2 event-booking/frontend

 ✓ src/lib/filters.test.js > filters <-> URL > reads known filters from the query string 16ms
 ✓ src/lib/filters.test.js > filters <-> URL > writes only the filters that are set, trimmed 1ms
 ✓ src/lib/filters.test.js > filters <-> URL > counts filters other than the free-text search 0ms
 ✓ src/lib/motion.test.js > tiltFor > does not tilt when the pointer is at the centre 17ms
 ✓ src/lib/motion.test.js > tiltFor > turns towards a pointer on the right edge by the full amount 5ms
 ✓ src/lib/motion.test.js > tiltFor > tips the top towards the viewer when the pointer is at the top edge 5ms
 ✓ src/lib/motion.test.js > tiltFor > tilts both ways in the bottom-left corner 0ms
 ✓ src/lib/motion.test.js > tiltFor > never tilts past the maximum, even outside the card 0ms
 ✓ src/lib/motion.test.js > tiltFor > scales with the maximum it is given 0ms
 ✓ src/lib/motion.test.js > motion pause preference > is off by default 4ms
 ✓ src/lib/motion.test.js > motion pause preference > is remembered once saved 8ms
 ✓ src/lib/motion.test.js > motion pause preference > can be turned back on 1ms
 ✓ src/lib/ticket.test.js > ticketCode > is the booking number padded to six digits and the event code 15ms
 ✓ src/lib/ticket.test.js > ticketCode > does not truncate long booking numbers 5ms
 ✓ src/lib/ticket.test.js > seatMap > draws one cell per seat for a small venue 7ms
 ✓ src/lib/ticket.test.js > seatMap > puts sold seats first, then yours, then the free ones 10ms
 ✓ src/lib/ticket.test.js > seatMap > scales a big venue down to at most 120 cells, keeping the proportions 1ms
 ✓ src/lib/ticket.test.js > seatMap > always shows at least one cell for your seats and for any seats left 1ms
 ✓ src/lib/ticket.test.js > seatMap > never shows more of your seats than are free 3ms
 ✓ src/lib/format.test.js > formatPrice > shows free events as "Free" 6ms
 ✓ src/lib/format.test.js > formatPrice > formats rupees with Indian digit grouping and no paise for whole amounts 5ms
 ✓ src/lib/format.test.js > formatPrice > keeps paise when there are any 0ms
 ✓ src/lib/format.test.js > availability > says an event that has started can no longer be booked 14ms
 ✓ src/lib/format.test.js > availability > says sold out when no seats are left 1ms
 ✓ src/lib/format.test.js > availability > warns when only a few seats are left 4ms
 ✓ src/lib/format.test.js > availability > treats under 5% of a big venue as a few seats 1ms
 ✓ src/lib/format.test.js > availability > otherwise shows how many seats are left 1ms
 ✓ src/lib/format.test.js > availability > reports how full the event is, as a percentage 3ms
 ✓ src/lib/format.test.js > maxTickets > is capped at 10 per booking 1ms
 ✓ src/lib/format.test.js > maxTickets > is the seats left when fewer than 10 remain 2ms
 ✓ src/lib/theme.test.js > categoryTone > gives concerts the sage tone 15ms
 ✓ src/lib/theme.test.js > categoryTone > gives conferences the sky tone 4ms
 ✓ src/lib/theme.test.js > categoryTone > gives every category its own tone, so categories are told apart at a glance 6ms
 ✓ src/lib/theme.test.js > categoryTone > keeps every tone in the blue, green and beige family 7ms
 ✓ src/lib/theme.test.js > categoryTone > falls back to a neutral sand tone for a category it does not know 6ms
 ✓ src/lib/calendar.test.js > buildIcs > creates a calendar entry starting at the event time in UTC 16ms
 ✓ src/lib/calendar.test.js > buildIcs > assumes the event lasts three hours 1ms
 ✓ src/components/TypingHeadline.test.jsx > TypingHeadline > gives screen readers the whole sentence at once 481ms
 ✓ src/components/TypingHeadline.test.jsx > TypingHeadline > starts empty with a caret, then types one letter at a time 30ms
 ✓ src/components/TypingHeadline.test.jsx > TypingHeadline > keeps the caret blinking for 2 seconds after the sentence is typed 16ms
 ✓ src/components/TypingHeadline.test.jsx > TypingHeadline > removes the caret once the 2 seconds are up 17ms
 ✓ src/components/TypingHeadline.test.jsx > TypingHeadline > shows the whole sentence with no caret when motion is reduced 16ms
 ✓ src/components/EventCard.test.jsx > EventCard > shows the event name, venue and price 261ms
 ✓ src/components/EventCard.test.jsx > EventCard > lets the user book a bookable event 115ms
 ✓ src/components/EventCard.test.jsx > EventCard > disables booking when the event is sold out 27ms
 ✓ src/components/EventCard.test.jsx > EventCard > disables booking when the event has started 27ms
 ✓ src/components/EventCard.test.jsx > EventCard > warns when only a few seats are left 23ms
 ✓ src/components/Layout.test.jsx > Layout background motion > lets people pause the moving background, and remembers it 385ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows only upcoming bookings first, with a ticket summary 363ms
 ✓ src/components/Layout.test.jsx > Layout background motion > starts paused when it was paused last time 64ms
stderr | src/components/Layout.test.jsx > Layout mobile menu > closes after choosing a page from it
You provided the `viewTransition` option to a router update, but you do not appear to be running in a DOM environment as `window.startViewTransition` is not available.

 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > moves past and cancelled bookings to their own view 167ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > starts at one ticket with the total shown 363ms
 ✓ src/components/Layout.test.jsx > Layout mobile menu > closes after choosing a page from it 199ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > adds seats inline and shows the new count 608ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > asks before cancelling, and keeping the booking sends nothing 108ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > lists upcoming events with a count 477ms
 ✓ src/components/Layout.test.jsx > Layout mobile menu > closes when the page changes by any other link, such as the logo 153ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > updates the total as tickets are added 155ms
stderr | src/pages/AuthPage.test.jsx > AuthPage > logs in and keeps the session
No routes matched location "/" 

 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > cancels after confirmation and moves the booking out of upcoming 156ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > deletes an event only after confirmation 144ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > searches by category when a category chip is pressed 191ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > cannot go above the seats left 156ms
 ✓ src/pages/AuthPage.test.jsx > AuthPage > logs in and keeps the session 876ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > reads filters from the URL, so a shared search link works 92ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows the reason when a cancel is refused 164ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > books the chosen number of tickets and confirms 212ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > offers to clear a search that finds nothing 151ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > shows the reason when the booking is refused 104ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > closes on Escape 69ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > offers to undo a cancellation, and undoing restores the booking 245ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > shows the booking as a ticket with its code and a QR code 97ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > says why an undo failed, for example when the seats were taken 214ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > shows which seats are sold, free and about to be yours 92ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > says how many seats each square stands for when a big venue is scaled down 32ms
 ✓ src/components/BookingDialog.test.jsx > BookingDialog > shows no scale note when every seat has its own square 11ms
 ✓ src/pages/AuthPage.test.jsx > AuthPage > shows the API message when the password is wrong 482ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > shows a duplicate event code under the code field 626ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > shows a sales overview with totals and each event's revenue 60ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > still manages events when the sales overview cannot load 23ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > books tickets and shows the new seat count on the card 318ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > spotlights the soonest event that can still be booked, skipping sold-out ones 54ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > books the spotlighted event straight from the spotlight 79ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > shows no spotlight when nothing can be booked 46ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > shows the API error when the event list cannot load 24ms
stderr | src/pages/AuthPage.test.jsx > AuthPage > registers, then logs straight in
No routes matched location "/" 

 ✓ src/pages/AuthPage.test.jsx > AuthPage > registers, then logs straight in 572ms
stderr | src/pages/AuthPage.test.jsx > AuthPage > logs straight in as the demo guest
No routes matched location "/" 

stderr | src/pages/AuthPage.test.jsx > AuthPage > logs straight in as the demo admin
No routes matched location "/" 

 ✓ src/pages/AuthPage.test.jsx > AuthPage > shows why registration was refused 613ms
 ✓ src/pages/AuthPage.test.jsx > AuthPage > logs straight in as the demo guest 56ms
 ✓ src/pages/AuthPage.test.jsx > AuthPage > logs straight in as the demo admin 48ms

 Test Files  14 passed (14)
      Tests  88 passed (88)
   Start at  04:25:02
   Duration  11.66s (environment 67%, setup 16%, tests 9%, import 6%, transform 1%, worker 1%)
```

## End to end (agent-browser, real Chrome)

Run against the live deployment: `BASE_URL=https://stub-kappa.vercel.app bash e2e/booking-flow.sh` (locally: `bash e2e/booking-flow.sh` with both servers running).

```

== 1. Logged-out visitors see the landing page
[agent-browser] launched browser
✓ Stub: event tickets for concerts, matches and talks
  https://stub-kappa.vercel.app/
https://stub-kappa.vercel.app/home/index.html
Event tickets across India
✓ Screenshot saved to e2e/screenshots/01-landing.png

== 2. Register a new account
✓ Stub · Event tickets
  https://stub-kappa.vercel.app/register
✓ Done
✓ Done
✓ Done
✓ Done
events coming up
✓ Screenshot saved to e2e/screenshots/02-events.png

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
Download ticket
✓ Screenshot saved to e2e/screenshots/03-booked.png

== 4. Cancel it from My bookings
✓ Done
2 tickets for 1 upcoming event.
✓ Done
Release 2 seats?
✓ Done
Cancelled. 2 seats released.
No upcoming tickets

== 4b. Undo the cancellation, then cancel again (seats end where they started)
✓ Done
Booking restored
2 tickets for 1 upcoming event.
✓ Done
✓ Done
No upcoming tickets
✓ Screenshot saved to e2e/screenshots/04-cancelled.png

== 5. One-click demo admin sees Manage events and the sales overview
✓ Done
✓ Stub · Event tickets
  https://stub-kappa.vercel.app/login
✓ Done
events coming up
✓ Stub · Event tickets
  https://stub-kappa.vercel.app/admin
seats on sale
Revenue by event
✓ Screenshot saved to e2e/screenshots/05-admin.png

== No uncaught page errors

PASS: landing, register, book, cancel and admin all work (e2e-1796943185@example.com)
```
