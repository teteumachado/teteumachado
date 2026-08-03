<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# teteumachado

Personal portfolio of Matheus Machado (indie hacker). pnpm monorepo with Turborepo. Next.js 16 App Router + Fastify API + Postgres (Drizzle).

## Commands

| Command | What |
|---|---|
| `pnpm dev` | Run web (`:3000`) + api (`:8000`) via turbo in parallel |
| `pnpm build` / `lint` / `typecheck` / `format` | Run across all packages (turbo) |
| `pnpm db:generate` / `db:push` / `db:studio` | Drizzle kit (schema in `packages/database`) |
| `pnpm dlx drizzle-kit migrate` | Apply generated migrations in `drizzle/` (no root script exists) |
| `docker compose up -d` | Start Postgres (bitnami, port 5432) for local dev |
| `pnpm dlx shadcn@latest add <component> -c apps/web` | Add shadcn component (style `base-nova`, Tabler icons) |

Verification order: `pnpm lint` then `pnpm typecheck` (per-package: `pnpm --filter <pkg> typecheck`).

## Env loading (gotchas)

- `apps/api/.env` — REQUIRED; api dev runs `tsx watch --env-file=.env source/index.ts`. Needs `DATABASE_URL`, `BETTER_AUTH_SECRET` (min 32 chars), `BETTER_AUTH_URL`, `CORS_ORIGIN`, `RESEND_API_KEY`, `EMAIL_FROM`, `PUBLIC_APP_URL`, `PORT` (no default).
- `apps/web/.env` — `NEXT_PUBLIC_API_URL` only (auto-loaded by Next).
- Root `.env` — `POSTGRES_*` for `docker-compose.yml`; `drizzle.config.ts` falls back to those defaults, so `pnpm db:*` works from root without `DATABASE_URL`.
- `packages/database` constructs the `pg` Pool at module load and zods `process.env` — importing `@workspace/database` or `@workspace/auth` without `DATABASE_URL` throws at import time.

## Architecture

- **`apps/web`** — Next.js 16 App Router, `base-nova` shadcn style, `@base-ui/react` (NOT Radix). Tabler icons, Framer Motion. Locale-first `app/[locale]/` via `next-intl` (proxy middleware in `proxy.ts` also guards auth). MDX blog (`pageExtensions` include md/mdx; rehype/remark plugins in `next.config.ts`). `output: 'standalone'`, `transpilePackages: ['@workspace/ui', '@workspace/auth']`.
- **`apps/api`** — Fastify 5 + `fastify-type-provider-zod`. Entry `source/index.ts`; routes in `source/modules/{projects,contacts,invites,users,tasks}/route.ts`, plugins in `source/plugins/`. Swagger UI at `/docs`. Path aliases `@/*` and `@config` (zod env schema in `source/lib/config.ts`). Builds to `dist/`.
- **`packages/auth`** — Better Auth (drizzle adapter, `basePath: '/auth'`). Server instance `source/index.ts`, client `source/client.ts`. Consumed by api (auth plugin) and web (middleware + `lib/session.ts`). Adds `systemRole` user field; counts `systemInvite` usage on signup.
- **`packages/database`** — Drizzle + `pg` Pool. Schemas in `source/schemas/*.ts`, aggregated + re-exported from `source/index.ts`. Relational query types in `source/types/`.
- **`packages/ui`** — Shared shadcn components (`@workspace/ui/components/<name>`), plus `@workspace/ui/{globals.css,lib,hooks}` exports. Tailwind 4 (`@tailwindcss/postcss`), globals in `src/styles/globals.css`. web tsconfig also maps `@workspace/ui/*` → `packages/ui/src/*`.
- **`packages/transactional`** — react-email templates, `PROPRIETARY` license. Subpath exports for blog article content (`./articles/pt`, `./articles/en`) and `./schemas`. Dev server on `:3001`.
- **`packages/eslint-config`** (`@workspace/eslint-config/{base,next-js,react-internal}`) and **`packages/typescript-config`** — shared configs.
- **`docs/`** — gitignored superpowers-generated docs; don't commit to it.

## Conventions

- No semicolons, single quotes, trailing commas es5 (Prettier enforced; also `prettier-plugin-tailwindcss`).
- Pre-commit: husky → `lint-staged` → `eslint --fix` on staged `*.{ts,tsx,js,jsx,mjs}`.
- Zod for env validation everywhere — mirror `apps/api/source/lib/config.ts` when adding API env vars.
- `pnpm@10.33.4`, Node >=20. `.npmrc` sets `shamefully-hoist=true`; `pnpm-workspace.yaml` `allowBuilds` whitelists esbuild/sharp, blocks msw.
- Workspace packages import each other via `@workspace/*` exports (or `@/*`/`@config` aliases), never relative paths.
- Fonts: Montserrat (sans), Geist Mono (mono), Merriweather (serif).
