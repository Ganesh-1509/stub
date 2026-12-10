<a href="docs/demo/stub-demo.mp4"><img src="docs/demo/stub-demo.gif" alt="A 20-second tour of Stub: searching events, booking seats with a live total, cancelling with undo, and the admin sales dashboard" width="100%"></a>

<sub>▶ A 20-second tour of the live app (silent preview). Click it for the full video with sound.</sub>

# Stub: Event Ticket Booking System

[![CI](https://github.com/Ganesh-1509/stub/actions/workflows/ci.yml/badge.svg)](https://github.com/Ganesh-1509/stub/actions/workflows/ci.yml)

A full-stack ticket booking app built test-first for the Incubyte TDD kata. People sign up, browse
and search upcoming events, see how many seats are left, book tickets and cancel them. Admins add,
edit and delete events and add seats.

**Live demo: https://stub-kappa.vercel.app.** Use "Try as guest" or "Try as admin" on the login
page. Both halves run as one Vercel project with two services (see `vercel.json`): the Vite
frontend serves every page and the FastAPI backend serves `/api`, backed by Neon Postgres.

| Layer | Stack |
|---|---|
| Backend | Python 3.13, FastAPI, SQLAlchemy 2, Alembic, PostgreSQL, JWT (PyJWT), bcrypt |
| Frontend | React 19 (JavaScript), Vite, Tailwind CSS 4, React Router |
| Tests | pytest + pytest-cov (against a real PostgreSQL test database), Vitest + Testing Library |

![Landing page](docs/screenshots/00-landing.png)

## What stands out

- **No overselling, proven by a test.** A booking takes its seats in one conditional SQL
  `UPDATE … WHERE seats_available >= :tickets AND starts_at > now()`. PostgreSQL locks the row, so
  concurrent requests queue up. `test_concurrent_bookings_never_oversell` fires 20 simultaneous
  bookings at 5 seats: exactly 5 succeed. A `CHECK (seats_available >= 0)` constraint backs it up.
- **Cancel exactly once.** Cancelling locks the booking row (`SELECT … FOR UPDATE`), so two clicks
  at the same moment can't both return the seats.
- **Price snapshot.** Each booking stores the unit price at booking time, so later price changes
  never alter what someone paid.
- **Errors you can show to people.** Every error is one sentence (`"Only 3 seats left for this
  event"`, `"Event code 'ROCK-2027' already exists"`). Validation errors also come back per field,
  so the admin form shows them under the right input.
- **Undo a cancellation.** After cancelling, a toast offers **Undo** for 7 seconds. It calls
  `POST /api/bookings/{id}/restore`, which re-reserves the seats with the same atomic `UPDATE` as a
  booking, so even an undo cannot oversell (and it says so plainly if the seats were taken).
- **A real ticket.** A confirmed booking appears as a ticket stub that prints out of a slot in 3D,
  with its code (`STUB-000099-HAMLET-PRI`) and a QR code, downloadable as an SVG.
- **Seat availability map.** The booking dialog shows sold, free and "yours" seats as a grid that
  updates with the ticket counter. The backend tracks seat *counts*, not numbered seats, so this is
  an availability picture, not seat selection; numbered seats would need a seats table and is the
  natural next step.
- **One-click demo logins.** "Try as guest" and "Try as admin" on the login page, backed by
  `python -m app.cli seed --demo-users`.
- **Sales overview for admins.** `GET /api/admin/stats` (one grouped SQL query) feeds revenue,
  tickets and bookings tiles and a revenue-per-event bar chart with tooltips and a table view.
- **A UI built for speed.** Filters live in the URL (shareable, Back button works), `/` jumps to
  search, the Book dialog has a bounded −/+ counter and a live total, a booking updates the seat
  meter in place, cancel is a two-step inline confirm, and bookings export to your calendar (.ics).
- **Petrol, ivory and saffron, with 3D motion.** 60% petrol blue, 30% ivory cards and surfaces,
  10% saffron actions, via scoped CSS variables. Subtle 3D throughout: a drifting backdrop, cards
  that flip up into place and tilt towards the pointer, a dialog that swings open, page changes
  that turn slightly (View Transitions API), a self-typing headline, and on the landing page a
  3D photo deck in the FAQ and a 3D seat field. "Pause background motion" and the system's
  reduced-motion setting turn it off; every text colour is checked at 5.7:1 contrast or more.
- **Accessible and responsive.** Skip link, visible focus, focus-trapped dialogs that close on
  Escape, labelled controls, 44px tap targets, reduced-motion support, and layouts from 320px up.

## Landing page

Logged-out visitors to `/` see a public landing page (`frontend/public/home/index.html`): what Stub
does, a live-HTML view of the event list and calendar, how booking works in three steps, the
no-overselling guarantee and a short FAQ. It's a static page, built and checked with the
[taste-skill](https://github.com/Leonxlnx/taste-skill) design kit (MIT licence, included in
`frontend/public/home/assets/`). Logged-in users go straight to the events dashboard.

## Architecture

```
backend/app/
  routers/        HTTP only: parse the request, call a service, return a schema
  services/       Business rules (AuthService, EventService, BookingService)
  repositories/   The only code that runs SQL
  models.py       SQLAlchemy tables (User, Event, Booking)
  schemas.py      Pydantic request/response shapes and validation
  errors.py       Domain errors (NotFound, Conflict, …) mapped to HTTP in one handler
  dependencies.py Wiring: builds services, resolves the current user from the JWT
  security.py     bcrypt hashing and JWT helpers (pure functions)
  cli.py          create-admin and seed commands
frontend/src/
  api/client.js   fetch wrapper + every endpoint in one place
  auth/           session context (token in localStorage)
  lib/            pure helpers (prices, availability, URL filters, .ics), unit-tested
  components/     EventCard, BookingDialog, Modal, FilterPanel, …
  pages/          Events, My bookings, Manage events, Login/Register
```

Services depend on repositories, not on SQL or FastAPI. That's why the race-condition fallbacks
can be tested with small stub repositories (`tests/test_race_conditions.py`), and why time-based
rules take an injectable clock.

### API

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/register` | anyone (always creates a regular user) |
| POST | `/api/auth/login` | anyone |
| GET | `/api/events` | logged in: upcoming events, soonest first |
| GET | `/api/events/search?q=&name=&venue=&category=&date_from=&date_to=&min_price=&max_price=` | logged in |
| GET | `/api/events/{id}` | logged in |
| POST | `/api/events` | admin |
| PUT | `/api/events/{id}` | admin (partial update) |
| DELETE | `/api/events/{id}` | admin (removes its bookings) |
| POST | `/api/events/{id}/add-seats` `{ "seats": 50 }` | admin |
| POST | `/api/events/{id}/book` `{ "tickets": 2 }` | logged in |
| GET | `/api/bookings/me` | logged in |
| POST | `/api/bookings/{id}/cancel` | the booking's owner |
| POST | `/api/bookings/{id}/restore` | the booking's owner (undo a cancellation) |
| GET | `/api/admin/stats` | admin: tickets sold and revenue per event and in total |

Interactive docs: http://localhost:8000/docs once the backend is running.

## Running it locally

### Quickest: Docker

```bash
docker compose up --build       # then open http://localhost:8080
```

This starts PostgreSQL, migrates it, loads the demo events and the demo accounts, and serves the
app (nginx forwards `/api` to the backend). Use **Try as guest** / **Try as admin** on the login
page. *Note: the Compose setup was written without Docker available on the development machine, so
it has not been run end to end yet; the manual setup below is the tested path.*

### Manual setup

You need **Python 3.12+**, **Node 20.19+** and **PostgreSQL 14+**.

### 1. Databases

Create a user and two databases (one for the app, one for tests), e.g. in `psql` as `postgres`:

```sql
CREATE USER event_booking WITH PASSWORD 'event_booking' CREATEDB;
CREATE DATABASE event_booking OWNER event_booking;
CREATE DATABASE event_booking_test OWNER event_booking;
```

### 2. Backend

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env            # edit if your database URL differs; set a real JWT_SECRET
alembic upgrade head            # create the tables
python -m app.cli seed --demo-users   # 12 demo events + the one-click demo accounts (optional)
python -m app.cli create-admin --name "Admin" --email admin@example.com --password change-me-123
uvicorn app.main:app --reload   # http://localhost:8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173 (proxies /api to :8000)
```

Log in with **Try as guest** / **Try as admin**, the admin you created, or a new account.

### Tests

Three layers, all run from the repo root:

```bash
backend/.venv/Scripts/python -m pytest backend --cov=app   # 115 tests on a real PostgreSQL test DB
npm --prefix frontend test                                 # 88 component and page tests (Vitest)
bash e2e/booking-flow.sh                                   # end to end in real Chrome (both servers running)
```

The end-to-end test uses [agent-browser](https://github.com/vercel-labs/agent-browser)
(`npm i -g agent-browser && agent-browser install`). It walks the main journey: landing page,
register, book 2 tickets (and get the downloadable ticket), cancel, undo, cancel again, and the
one-click demo admin with the sales overview. It also checks that page changes
run a View Transition and that the page throws no errors. It only uses labels, roles and visible
text, so it tests behaviour rather than styling.

The latest run of all three is in [docs/test-report.md](docs/test-report.md):
**115 backend tests, 88 frontend tests and the end-to-end journey passing.**

**CI:** `.github/workflows/ci.yml` runs backend lint and tests (against a PostgreSQL 16 service)
and frontend tests and build on every push and pull request.

## Screenshots

| | |
|---|---|
| ![Events](docs/screenshots/02-events.png) | ![Login](docs/screenshots/01-login.png) |
| ![Book tickets](docs/screenshots/03-book-tickets.png) | ![Manage events](docs/screenshots/05-admin.png) |
| ![My bookings](docs/screenshots/04-my-bookings.png) | |
| ![Events on a phone](docs/screenshots/06-mobile-events.png) | ![Bookings on a phone](docs/screenshots/07-mobile-bookings.png) |

## How it was built (TDD)

The commit history follows red → green → refactor: each `test: … (red)` commit adds failing tests
and the next `feat: … (green)` or `fix: … (green)` commit makes them pass. Backend tests run against
real PostgreSQL, because the booking rules depend on database behaviour (row locks, constraints) that
a mock would hide.

- **Bugs start as failing tests.** Two bugs found while testing in a real browser were each
  reproduced by a red test before being fixed: page transitions silently not running (an e2e check)
  and the mobile menu staying open after navigating (a component test).
- **Characterization tests for code written before its tests.** The frontend pages were built
  before they had page-level tests, so those tests were added (and labelled) as characterization
  tests. To prove they can fail, deliberate breaks were made to the real code and each was caught.
- **Only the boundary is faked.** Frontend tests replace `fetch` with complete, realistic API
  responses; the router, auth and providers are the real ones.
- **[tdd-guard](https://github.com/nizos/tdd-guard)** runs as a Claude Code hook in this repo
  (`.claude/settings.json`). It checks each AI edit against the latest test results, which the
  pytest and Vitest reporters write to `.claude/tdd-guard/data/`. See `CLAUDE.md`.

## My AI Usage

**Tools:** Claude Code (Anthropic's CLI agent, model Claude Opus 5.5), used throughout, together
with these open-source add-ons:

| Add-on | What it did here |
|---|---|
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Design rules and checks for the landing page; palette, type, licensed photos |
| [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Design-system search (style, palette) and the UX pre-delivery checklist behind the pastel redesign |
| [superpowers](https://github.com/obra/superpowers) | Its TDD and testing guidance: watch every test fail, mutation checks, no testing of mocks |
| [tdd-guard](https://github.com/nizos/tdd-guard) | A hook that blocks AI edits not backed by a failing test |
| [agent-browser](https://github.com/vercel-labs/agent-browser) | Real-browser end-to-end test and visual QA at 1440, 1024, 768, 390 and 375px |
| [design-motion-principles](https://github.com/kylezantos/design-motion-principles) | Rules for the 3D motion: purpose, timing, easing, interruptible transitions, reduced motion |
| [brag](https://github.com/latent-spaces/brag) (`/brag-slim`) | The 20-second tour at the top: storyboard, real screens captured from the live site, rendered frame by frame in Chrome with a generated soundtrack, encoded with ffmpeg |
| dataviz (Claude skill) | Chart form, mark specs and the palette validator for the admin sales chart |

Every commit it helped with carries a `Co-Authored-By: Claude` trailer, and the full, unedited
chat history is in [`prompts/`](prompts/).

**How I used it:**

- **Choosing the stack.** I gave it the assessment PDF. Because I'm not comfortable with
  TypeScript, we chose FastAPI + plain-JavaScript React.
- **Environment setup.** Installing Python and the packages, and creating the PostgreSQL user and
  databases.
- **Writing tests first, then code.** For each feature it wrote the failing tests from the spec's
  business rules, ran them to show red, then wrote the implementation and showed green. I reviewed
  each step and asked it to explain the design (layers, atomic seat updates, row locking).
- **Design.** I pointed it at a design skill (taste-skill), which it used to pick the palette and
  typefaces, source licensed stand-in photographs from Wikimedia Commons, and build and check the
  public landing page against the skill's layout, copy and accessibility checks.
- **Checking its own work.** It drove the running app in a real browser at desktop, tablet and
  phone sizes, found problems (demo event times in the wrong time zone, a mis-encoded photo credit,
  page transitions silently not running, the mobile menu staying open) and fixed each test-first.

  **REFLECTION**
  I used AI to code parts of the website and used git repos to train it to design a professional website with immaculate UI?UX

## Photo credits

Event photographs are stand-ins from Wikimedia Commons under CC BY / CC BY-SA licences. The
photographer credits are in the app's footer and in `frontend/public/img/credits.json`.
