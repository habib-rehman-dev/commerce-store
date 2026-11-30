# Copilot Instructions

## Repository overview

This is an npm/Turborepo monorepo for a headless commerce application:

- `apps/web`: Next.js App Router frontend (Next.js 16 / React 19), Auth.js v5, Tailwind CSS v4, and shadcn/ui.
- `apps/api`: FastAPI backend using async SQLAlchemy 2.0, Pydantic, Alembic, SQLite locally, and PostgreSQL in production.
- `packages/ui`: shared shadcn/ui components exported through `@workspace/ui`.
- `packages/types`: shared TypeScript API contracts exported through `@workspace/types`.
- `packages/eslint-config` and `packages/typescript-config`: shared lint and TypeScript configuration.

The frontend calls the FastAPI service directly, usually through `apps/web/lib/api.ts`. Auth.js owns browser/session state and stores the FastAPI access token in the JWT session. FastAPI validates that JWT using the shared `AUTH_SECRET` and its `sub` claim.

## Commands

Run JavaScript workspace commands from the repository root.

```bash
npm install
npm run dev                 # Start all persistent Turborepo dev tasks
npm run dev:web             # Start only Next.js
npm run dev:api             # Start FastAPI on port 8000
npm run build               # Build all workspaces
npm run lint                # Lint all workspaces
npm run typecheck           # Type-check all workspaces
npm run format              # Run workspace format tasks
npx turbo build --filter=web
npx turbo lint --filter=web
npx turbo typecheck --filter=web
```

To lint or type-check one web file/package surface:

```bash
cd apps/web
npx eslint app/page.tsx
npm run typecheck
```

The backend uses the prepared virtual environment in `apps/api/.venv`:

```bash
cd apps/api
.venv/bin/alembic upgrade head
.venv/bin/uvicorn app.main:app --reload --port 8000
.venv/bin/python seed.py
curl http://localhost:8000/api/health
```

There is currently no test suite, test runner, or test configuration in the repository. Do not assume `pytest`, Jest, Vitest, or Playwright commands exist until tests and configuration are added. A useful targeted backend syntax check is:

```bash
cd apps/api
.venv/bin/python -m compileall app
```

## Backend structure and conventions

- Follow the three-layer feature pattern:
  - `app/routers/`: FastAPI routes, request parsing, status codes, and HTTP error responses.
  - `app/services/`: database-backed business operations.
  - `app/models/`: SQLAlchemy 2.0 declarative ORM entities.
  - `app/schemas/`: Pydantic request/response models.
- Database access is async. Route handlers and service functions that touch SQLAlchemy should use `async def`, `AsyncSession`, `select(...)`, and `selectinload(...)` for eager-loaded relationships.
- `app.core.database.get_db` owns the async session transaction and rolls back on exceptions.
- `app.models.__init__` explicitly imports every model so `Base.metadata.create_all` and Alembic see the complete schema.
- API startup in `app.main.lifespan` creates missing tables, then feature routers are mounted with `/api/<feature>` prefixes. Keep global API behavior in `app.main.py`; keep feature behavior in its router.
- Use `app.core.deps.get_current_user_id` for authenticated routes and `require_admin` for admin-only routes. FastAPI JWT verification reads `Authorization: Bearer <token>`.
- Pydantic response schemas use `ConfigDict(from_attributes=True)`. Use `PATCH` for partial updates and `model_dump(exclude_unset=True)` in update services.
- Database configuration is centralized in `app/core/config.py` and reads `apps/api/.env.local`. PostgreSQL URLs are normalized for async `asyncpg` and synchronous Alembic usage.
- The initial Alembic migration is in `apps/api/alembic/versions/`; create migrations with Alembic after model changes instead of relying only on `create_all`.
- Product image uploads accept JPEG, PNG, WebP, and GIF, limit uploads to 10 MB, use Cloudinary when configured, and otherwise write both API and web public upload locations.

## Frontend structure and conventions

- Use App Router Server Components by default. Add `"use client"` only for state, event handlers, or browser APIs. Preserve Next.js async `params`/`searchParams` as required by the App Router.
- Server pages and route handlers fetch FastAPI data through `fetchApi<T>()`. It uses `API_URL`/`NEXT_PUBLIC_API_URL`, disables caching, and adds bearer tokens when `options.token` is supplied.
- Shared contracts belong in `packages/types/src/index.ts` and are imported as `@workspace/types`.
- Shared UI primitives belong in `packages/ui/src/components/` and are imported as `@workspace/ui/components/<name>`.
- The shared theme and `cn()` utility are in `packages/ui/src/styles/globals.css` and `packages/ui/src/lib/utils.ts`.
- Add shadcn components from `apps/web` so the CLI writes shared components to `packages/ui`; for example:

  ```bash
  cd apps/web
  npx shadcn@latest add dialog table select
  ```

- Auth configuration is `apps/web/lib/auth.ts`, with credentials and Google providers. Credentials authenticate against `/api/auth/login`; Google identities are synchronized through `/api/auth/google`. The JWT callback stores `sub`, `role`, and `accessToken`, and the session callback exposes them through the typed Auth.js session.
- `apps/web/middleware.ts` protects dashboard, orders, cart, and checkout routes and restricts `/admin` to admins. Match changes in middleware with corresponding route behavior.
- Keep the NextAuth catch-all route in `apps/web/app/api/auth/[...nextauth]/route.ts`.
- Environment names that matter: server-only `API_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, and `AUTH_GOOGLE_SECRET`; browser-visible values use `NEXT_PUBLIC_*`. Match backend `CLIENT_URL` to the web origin.

## Repository guidance already present

- Read `.agents/skills/` for repository-specific FastAPI, Next.js, Auth.js, shadcn, Tailwind, and SQLAlchemy/Alembic guidance.
- The root and web `AGENTS.md` files currently contain the Next.js framework-version warning: verify APIs against `node_modules/next/dist/docs/` rather than relying on older Next.js knowledge.
