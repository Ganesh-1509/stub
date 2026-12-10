# Event booking (Incubyte TDD kata)

FastAPI + PostgreSQL backend in `backend/`, React + Vite + Tailwind (plain JavaScript) frontend in `frontend/`.

## Working rules

- Strict TDD: write one failing test, run it and watch it fail for the right reason, write the minimum code
  to pass, run the whole suite, then refactor. Commit `test: ... (red)` and `feat: ... (green)` separately.
- tdd-guard (project plugin) checks edits against the latest test results in `.claude/tdd-guard/data/`.
  Run tests **from the repo root** so the reporters write there:
  - backend: `backend/.venv/Scripts/python -m pytest backend`
  - frontend: `npm --prefix frontend test`
- Every AI-assisted commit ends with a `Co-Authored-By:` trailer for the AI.
- End-to-end checks use agent-browser: `bash e2e/booking-flow.sh` with both servers running.
