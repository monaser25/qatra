# Supabase (app-side foundation)

App-side Supabase wiring added in Phase 2C. Schema + RLS live in
`supabase/migrations/` (Phases 2A/2B). The hosted Supabase project is connected,
and `src/lib/supabase/database.types.ts` is generated from the hosted database.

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
- `signOut()` — server action that clears the auth cookies.
- `signOutAndRedirect(locale)` — server action used by the admin shell logout
  form; redirects to the localized admin login page.

Staff are provisioned by an admin / the service role (no public signup); there
is no public signup.

## Admin auth slice

Implemented routes:

- `/{locale}/admin/login` — localized email/password login using the browser anon
  client.
- `/{locale}/admin` — protected placeholder admin home guarded by
  `getCurrentUser()` and `getCurrentProfile()`.
- `/auth/callback` and `/{locale}/auth/callback` — code exchange routes for
  email-confirm, recovery, and future OAuth flows. The locale-prefixed route
  covers next-intl's `localePrefix: "always"` redirects.

The protected admin layout signs out authenticated users whose profile is
missing or inactive, then redirects them back to login with `error=no_access`.

## Generated types

`src/lib/supabase/database.types.ts` is generated from the hosted schema:

```
supabase gen types typescript --project-id <ref> > src/lib/supabase/database.types.ts
```

Regenerate after any hosted schema change.

## Middleware / proxy composition

`src/proxy.ts` composes next-intl routing with Supabase session refresh. It
builds the next-intl response first, creates an anon-key Supabase server client
from the request cookies, calls `auth.getUser()` to refresh the session when
needed, and writes refreshed auth cookies plus Supabase cache headers onto the
same response. Public visitor pages remain statically generated; auth routes
such as `/admin` and `/auth/callback` are dynamic.

Env values (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`) live in `.env.local`, never committed. See
`.env.example`.
