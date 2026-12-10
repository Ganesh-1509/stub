/**
 * One-click demo accounts for reviewers. They match the backend's
 * `python -m app.cli seed --demo-users` (app/cli.py DEMO_GUEST / DEMO_ADMIN).
 * Demo data only, so it is fine for these to be public.
 */
export const DEMO_ACCOUNTS = {
  guest: { label: 'Try as guest', email: 'guest@stub.example', password: 'stub-guest-demo' },
  admin: { label: 'Try as admin', email: 'admin@stub.example', password: 'stub-admin-demo' },
}
