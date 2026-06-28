# Supabase (app-side foundation)

App-side Supabase wiring added in Phase 2C. Schema + RLS live in
`supabase/migrations/` (Phases 2A/2B). No hosted project is connected yet; types
are generated from the local stack.

## Clients (`src/lib/supabase/`)

| File | Key | Runs as | Use from | RLS |
| --- | --- | --- | --- | --- |
| `client.ts` → `createClient()` | anon (public) | the visitor's session | Client Components | enforced |
| `server.ts` → `createClient()` | anon (public) | the request's session (cookies) | Server Components, Route Handlers, Server Actions | enforced |
| `admin.ts` → `createAdminClient()` | **service role** | superuser | **server-only**, trusted backend ops | **bypassed** |

Boundary rules:

- `server.ts`, `admin.ts`, and `auth.ts` import `server-only`, so importing them
  from a Client Component is a **build error**. The service-role key is read from
  `SUPABASE_SERVICE_ROLE_KEY` (a non-`NEXT_PUBLIC_` var) and never reaches the
  browser bundle.
- Use `admin.ts` **only** where bypassing RLS is intended and the request is
  already validated (e.g. the future contact-inquiry insert path: Turnstile +
  honeypot + rate limit + server validation, then a service-role insert). Normal
  user-scoped reads/writes go through the anon/server client so RLS stays in
  force.

## Auth helpers (`src/lib/supabase/auth.ts`, `actions.ts`)

- `getCurrentUser()` — JWT-validated user (`auth.getUser()`), or null.
- `getCurrentProfile()` / `getCurrentRole()` — read the signed-in user's profile
  under their own session; authorized by the `profiles_select_self` RLS policy
  (no service-role bypass). `getCurrentRole()` returns null for inactive staff.
- `signOut()` — server action that clears the auth cookies (scaffold; not wired
  to UI yet).

Staff are provisioned by an admin / the service role (no public signup); there
is no login page or `/auth/callback` route yet — deferred to the auth slice.

## Generated types

`src/lib/supabase/database.types.ts` is generated from the local schema:

```
supabase gen types typescript --local > src/lib/supabase/database.types.ts
```

Regenerate after any migration. (Against a hosted project later:
`supabase gen types typescript --project-id <ref> > …` or via the Supabase MCP.)

## Middleware / proxy composition (planned, not yet implemented)

`src/proxy.ts` currently runs only the next-intl middleware. Supabase
cookie-based auth needs a session refresh on each request. When the dashboard
auth lands, the proxy will compose both: run Supabase `updateSession` (refresh
cookies) and the next-intl handler in one middleware, returning a single
response that carries both the refreshed auth cookies and the i18n
locale/redirect headers. This does **not** affect public visitor pages — they
stay statically generated; only authenticated/dashboard routes read the session.

## Hosted project (later)

The production project lives in a separate Supabase org. To connect for type
generation / deployment: grant MCP access to that org (or use a project access
token), then `supabase link --project-ref <ref>` and `supabase db push` to apply
the migrations. Env values (`NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) go in `.env.local`,
never committed. See `.env.example`.
