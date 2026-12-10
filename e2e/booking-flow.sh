#!/usr/bin/env bash
# End-to-end check of the main user journey in a real browser, with agent-browser
# (https://github.com/vercel-labs/agent-browser).
#
#   1. a logged-out visit to / shows the public landing page
#   2. register a new account (lands on the events page)
#   3. book 2 tickets for an event and see the confirmation
#   4. find the booking under My bookings, cancel it, undo, cancel again
#   5. log in with the one-click demo admin and see Manage events and sales
#
# Needs both servers running (backend on :8000, frontend on :5173) and the demo
# data (python -m app.cli seed). Each run books and then cancels, so seat counts
# end where they started. Exits non-zero at the first step that fails.
#
#   bash e2e/booking-flow.sh
#   BASE_URL=http://localhost:5173 EVENT="Arijit Singh Live" bash e2e/booking-flow.sh

set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:5173}"
EVENT="${EVENT:-Arijit Singh Live}"
SHOTS="${SHOTS:-e2e/screenshots}"
export AGENT_BROWSER_DEFAULT_TIMEOUT="${AGENT_BROWSER_DEFAULT_TIMEOUT:-15000}"

SESSION="$(agent-browser session id --scope worktree --prefix e2e)"
ab() { agent-browser --session "$SESSION" "$@"; }
step() { printf '\n== %s\n' "$*"; }
cleanup() { ab close >/dev/null 2>&1 || true; }
trap cleanup EXIT

mkdir -p "$SHOTS"
STAMP="$(date +%s)"
EMAIL="e2e-${STAMP}@example.com"

step "1. Logged-out visitors see the landing page"
ab --init-script e2e/vt-counter.js open "$BASE_URL/"
ab wait --url "**/home/index.html"
ab wait --text "Event tickets across India"
ab screenshot "$SHOTS/01-landing.png"

step "2. Register a new account"
ab open "$BASE_URL/register"
ab find label "Your name" fill "E2E Tester"
ab find label "Email" fill "$EMAIL"
ab find label "Password" fill "e2e-pass-123"
ab find role button click --name "Create account"
ab wait --text "events coming up"
ab screenshot "$SHOTS/02-events.png"

step "2b. Moving between pages runs a view transition"
# e2e/vt-counter.js (an init script) counts document.startViewTransition calls on <html data-vt>.
BEFORE="$(ab eval "document.documentElement.dataset.vt || 0" | tr -dc '0-9')"
ab find role link click --name "My bookings"
ab wait --text "Your tickets"
AFTER="$(ab eval "document.documentElement.dataset.vt || 0" | tr -dc '0-9')"
VT_COUNT=$(( ${AFTER:-0} - ${BEFORE:-0} ))
if [ "${VT_COUNT:-0}" -lt 1 ]; then echo "FAIL: no view transition ran (count ${VT_COUNT:-0})"; exit 1; fi
echo "view transitions run: $VT_COUNT"
ab find role link click --name "Events"
ab wait --text "events coming up"

step "3. Book 2 tickets for $EVENT"
ab find role button click --name "Book tickets for $EVENT"
ab wait --text "Up to 10 per booking"
ab find role button click --name "Add a ticket"
ab find role button click --name "Confirm 2 tickets"
ab wait --text "You're going to $EVENT"
ab wait --text "Download ticket"
ab screenshot "$SHOTS/03-booked.png"

step "4. Cancel it from My bookings"
ab find role link click --name "See my bookings"
ab wait --text "2 tickets for 1 upcoming event."
ab find role button click --name "Cancel booking"
ab wait --text "Release 2 seats?"
ab find role button click --name "Yes, cancel"
ab wait --text "Cancelled. 2 seats released."
ab wait --text "No upcoming tickets"

step "4b. Undo the cancellation, then cancel again (seats end where they started)"
ab find role button click --name "Undo"
ab wait --text "Booking restored"
ab wait --text "2 tickets for 1 upcoming event."
ab find role button click --name "Cancel booking"
ab find role button click --name "Yes, cancel"
ab wait --text "No upcoming tickets"
ab screenshot "$SHOTS/04-cancelled.png"

step "5. One-click demo admin sees Manage events and the sales overview"
ab find role button click --name "Log out"
ab open "$BASE_URL/login"
ab find role button click --name "Try as admin"
ab wait --text "events coming up"
ab open "$BASE_URL/admin"
ab wait --text "seats on sale"
ab wait --text "Revenue by event"
ab screenshot "$SHOTS/05-admin.png"

step "No uncaught page errors"
ERRORS="$(ab errors 2>&1 || true)"
if printf '%s' "$ERRORS" | grep -qiE "error|exception"; then
  printf '%s\n' "$ERRORS"
  echo "FAIL: the page threw errors"
  exit 1
fi

printf '\nPASS: landing, register, book, cancel and admin all work (%s)\n' "$EMAIL"
