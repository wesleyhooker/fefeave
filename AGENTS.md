# AGENTS.md

## Cursor Cloud specific instructions

This section captures non-obvious, durable setup/run caveats for FefeAve in the Cursor Cloud VM.
Standard commands live in `README.md`, `docs/DEV.md`, and the `Makefile`; prefer those and only the
notes below.

### Node version (important)

- The app **must run on Node 20**. The VM ships a system Node 22 at `/exec-daemon/node` that takes
  PATH precedence, and Node 22 breaks `node-pg-migrate --tsx` migrations with
  `ERR_REQUIRE_CYCLE_MODULE`. Node 20 is installed via `nvm` and prepended to `PATH` in `~/.bashrc`,
  so **new login shells (including new tmux sessions) already use Node 20** — verify with `node -v`
  → `v20.20.2`. If a shell somehow shows v22, run
  `export PATH="$HOME/.nvm/versions/node/v20.20.2/bin:$PATH"`.
- Backend logs a harmless AWS SDK warning that it will require Node >=22 in 2027; ignore it locally.

### Services & how to run (dev)

- **Postgres**: runs in Docker via `docker compose up -d postgres` (port 5432, creds `fefeave/fefeave`).
  The Docker daemon is not auto-started in a fresh VM — start it first with `sudo dockerd` (leave it
  running in a tmux/background session) before `make dev-db-up` / `docker compose`.
- **Backend API** (`make dev-api`): Fastify on `:3000`, `AUTH_MODE=dev_bypass`. Health:
  `http://localhost:3000/api/health`; Swagger: `http://localhost:3000/docs`.
- **Frontend** (`make dev-ui`): Next.js on `:3001` (serves public, admin, portal). Never run two Next
  dev servers on the same `.next` (a singleton guard blocks it) — see `docs/DEV.md`.
- Env files are gitignored and must exist locally: `backend/.env` (from `backend/.env.example`) and
  `frontend/.env.local` (from `frontend/.env.example`, with a random `AUTH_SESSION_SECRET`). After a
  fresh clone, recreate them if missing.
- Run migrations (`make dev-migrate`) and optional seed (`make dev-seed`) before using the app;
  migrations are manual by design.

### Local admin/portal login without Cognito

- `/admin/*` and `/portal/*` require a `fefeave_session` cookie; there is no local password login.
  Use the dev-bootstrap endpoint (localhost-only, backend must be `dev_bypass`): set
  `AUTH_DEV_BOOTSTRAP_ENABLED=1` and `AUTH_DEV_BOOTSTRAP_SECRET=<secret>` in `frontend/.env.local`,
  restart the frontend, then visit
  `http://localhost:3001/api/auth/dev-bootstrap?secret=<secret>&next=/admin/dashboard` to mint a
  session and redirect in. Change `AUTH_DEV_BYPASS_ROLE` in `backend/.env` (ADMIN/OPERATOR/WHOLESALER)
  to test other surfaces. Frontend env changes require a dev-server restart.

### Tests

- Backend unit tests (`cd backend && npm test`) need no DB. Backend **integration** tests
  (`npm run test:integration`) need Docker Postgres and cover ledger/settlement/migration changes.
- Frontend tests: `cd frontend && npm test` (node test runner); lint: `npm run lint`.
