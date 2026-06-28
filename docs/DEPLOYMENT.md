# Deployment

## Current State

The repository is a local Next.js app with scripts:

```text
npm run build
npm run lint
```

There is no Supabase project, Vercel project configuration, CI pipeline, or environment inventory committed yet.

For this repo, do not run dev/start servers in the agent sandbox. Verification for code tasks is build plus lint only.

## Target Hosting

Use:

- Vercel for Next.js hosting.
- Supabase for Postgres, Auth, RLS, Storage, and Edge Functions.
- Supabase Storage for project media and inquiry uploads.

Production accounts and recurring billing should be owned by the client, not the developer. This includes Vercel, Supabase, Resend, Cloudflare, Upstash, analytics accounts, and any paid storage/processing services.

## Environments

Solo-appropriate default:

- Production
- Preview

Optional:

- Staging, only if the client needs a persistent QA environment separate from Vercel previews.

Do not require three permanent environments unless the project complexity or client workflow justifies the cost.

## Environment Variables

Planned variables:

| Variable | Scope | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Client/server | Public site origin |
| `NEXT_PUBLIC_SUPABASE_URL` | Client/server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client/server | Public anon key, protected by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Edge/server admin operations |
| `SUPABASE_JWT_SECRET` | Server only | Token verification if needed |
| `RESEND_API_KEY` | Server only | Email sending |
| `RESEND_FROM_EMAIL` | Server only | Verified sender |
| `LEAD_NOTIFICATION_EMAIL` | Server only | Management notification recipient |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Client/server | Turnstile widget |
| `TURNSTILE_SECRET_KEY` | Server only | Turnstile verification |
| `UPSTASH_REDIS_REST_URL` | Server only | Rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Server only | Rate limiting |
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` | Client/server | Loaded only after consent |
| `NEXT_PUBLIC_CLARITY_PROJECT_ID` | Client/server | Loaded only after consent |
| `NEXT_PUBLIC_VERCEL_ANALYTICS_ENABLED` | Client/server | Consent-gated enable flag |
| `SHEET_EXPORT_SECRET` | Server only | Export signing/internal guard if needed |
| `STORAGE_PRIVATE_BUCKET` | Server only | Inquiry uploads |
| `STORAGE_PUBLIC_BUCKET` | Server only | Public media |

Create `.env.example` when implementation begins. Do not commit `.env`.

## Supabase Deployment

Foundation steps:

1. Create Supabase project under client billing.
2. Create database enums, tables, indexes, and constraints.
3. Enable RLS on every table.
4. Add RLS policies for public/admin/editor/sales/viewer.
5. Configure Auth providers and 2FA policy for admins.
6. Create Storage buckets:
   - Public media bucket for project/blog images.
   - Private inquiry uploads bucket.
7. Deploy Edge Functions:
   - `submit-inquiry`
   - `send-lead-email`
   - `process-media`
   - `export-inquiries`
8. Seed initial settings and content migrated from the static UI.

## Vercel Deployment

Steps:

1. Import the repository into Vercel.
2. Configure framework as Next.js.
3. Add environment variables for production and preview.
4. Connect production domain.
5. Confirm automatic HTTPS.
6. Configure preview deployments for branches/PRs if using GitHub.
7. Enable Vercel Analytics only after consent gating is implemented.

## CI/CD Intent

Minimum gates:

```text
npm run build
npm run lint
```

No test script currently exists. If tests are added later, CI should include them.

For docs-only changes, build/lint may be skipped when explicitly scoped as docs-only by the orchestrator.

## Backup And Rollback

Supabase:

- Enable automated database backups appropriate to the selected plan.
- Export schema migrations into the repo once implementation begins.
- Back up Storage buckets or define a restore process for media.
- Test restore path before launch.

Vercel:

- Use deployment history for frontend rollback.
- Keep environment variable changes documented.
- Tag production releases once production starts.

Content rollback:

- Use `publish_state` to hide broken content quickly.
- Use `audit_log` to identify who changed sensitive records.
- Keep admin destructive actions soft-delete or archived where practical.

## Production Checklist

Before production:

- Build passes.
- Lint passes.
- RLS policies reviewed.
- No secrets in repo.
- `.env.example` exists.
- `/` redirects to `/en`.
- `/en` and `/ar` routes work.
- `hreflang` links are emitted.
- Sitemap and robots are present.
- JSON-LD is present where required.
- Contact form persists inquiry and sends email.
- Turnstile and rate limiting are active.
- Analytics loads only after consent.
- Private inquiry uploads use signed URLs.
- Admin 2FA is enabled.
- Backup/rollback process is documented.
