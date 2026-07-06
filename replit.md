# Academic EWS Portal

A university Academic Early Warning System (EWS) portal for Nigerian institutions, tracking student risk levels based on NUC (National Universities Commission) regulatory standards.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/ews-portal run dev` — run the frontend (port 21221)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — express-session secret

## Demo Credentials

| Role     | Email                  | Password     |
|----------|------------------------|--------------|
| Admin    | admin@uni.edu.ng       | admin123     |
| Lecturer | adesina@uni.edu.ng     | lecturer123  |
| Student  | chidi@uni.edu.ng       | student123   |
| Student  | amina@uni.edu.ng       | student123   |

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter (routing), TanStack Query, Tailwind CSS v4
- API: Express 5 + express-session (cookie-based auth)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- DB schema: `lib/db/src/schema/` (users, students, courseUploads)
- API contract: `lib/api-spec/openapi.yaml`
- Generated hooks: `lib/api-client-react/src/generated/`
- API routes: `artifacts/api-server/src/routes/` (auth, admin, lecturer, student)
- NUC risk engine: `artifacts/api-server/src/lib/riskEngine.ts`
- Frontend pages: `artifacts/ews-portal/src/pages/` (login, admin, lecturer, student)

## Architecture decisions

- Session-based auth via express-session (not JWT) — fits the institutional/role-based model
- NUC risk engine is pure server-side logic in `riskEngine.ts` — recalculated on every read for correctness
- Passwords stored as plaintext for demo purposes only — hash with bcrypt before production
- All API routes under `/api` prefix, frontend proxied through shared reverse proxy at root `/`
- `credentials: "include"` set globally in `customFetch` so cookies flow automatically

## Product

Three-role institutional portal:
- **Admin**: Register lecturers and students, view system-wide risk breakdown stats
- **Lecturer**: Upload course assessment data (CA score /40, Exam /60, Attendance %) per student; see real-time risk badges
- **Student**: View personal profile, NUC compliance risk status (Critical/Warning/Stable), and all course records

NUC Early Warning thresholds:
- Attendance < 75% → Attendance Default flag
- CA Score < 16/40 → Deficient CA Warning flag
- 2+ flags OR attendance < 60% → Critical Risk

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change before editing routes
- The API server must rebuild (via workflow restart) to pick up route changes — it uses esbuild
- `pnpm run typecheck:libs` must pass before leaf artifact typechecks see fresh workspace declarations
