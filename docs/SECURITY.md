# Security

## Current State (Phase 5A — 2026-07-01)

Phase 5A has been implemented. The contact/inquiry pipeline now includes:
- **Cloudflare Turnstile** server-side verification
- **Upstash Redis** rate limiting (with in-memory fallback)
- **Resend** email notification on new inquiry (best-effort)
- **Salted IP hashing** via `IP_HASH_PEPPER` env var
- **Honeypot** field (existing, retained as additional layer)

## Target Auth Model

Use Supabase Auth for dashboard users.

Roles live in `profiles.role`:

- `admin`: full access.
- `editor`: content management.
- `sales`: inquiries and sales notes.
- `viewer`: read-only dashboard access.

Admin accounts must use 2FA. Non-admin 2FA is recommended but not mandatory unless the client requires it.

## RBAC To RLS Mapping

RLS is mandatory on every table.

Policy intent:

- Public users can read only published public content.
- Public users cannot read inquiries, files, profiles, audit logs, or private settings.
- Contact submissions go through a validated server path or Edge Function.
- Editors can manage content tables but not users, inquiry status, or sensitive settings by default.
- Sales can manage inquiries and notes but not public content.
- Viewers can read dashboard data allowed by policy but cannot write.
- Admins can manage all application data.

Never rely on client-side role checks alone. UI guards are convenience; RLS is enforcement.

## Validation Layers

Use both client and server validation.

Client validation:

- Required fields.
- Email format.
- Basic file type/size hints.
- Friendly inline errors.

Server validation:

- All client rules repeated.
- Input length limits.
- URL validation and normalization.
- Service/category allowlists.
- File mime-type validation.
- File extension validation.
- Upload size enforcement.
- Hex color validation.
- WCAG contrast validation before project publish.
- Publish-state transition validation.

Sanitize rich text or Markdown before rendering public content. Treat admin-entered content as untrusted.

## Form Spam Protection (Phase 5A)

### Turnstile (Cloudflare)

Implemented in `src/lib/inquiries/turnstile.ts`.

- **Non-production (dev/CI):** If `TURNSTILE_SECRET_KEY` is missing, verification is skipped with a server-side warning. If the key is present and the token is invalid, submission is blocked. Network errors are permissive (allow) in non-production.
- **Production:** `TURNSTILE_SECRET_KEY` is **required**. Missing = hard throw (submission blocked). Token verify failure blocks submission. Network errors also fail closed (throw).
- The widget (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`) is rendered client-side. If the site key is missing, no widget is shown; the server still applies the token check.
- The hidden `cf-turnstile-response` field is submitted alongside form data.

### Honeypot

The `company_url` hidden field silently returns a fake success to bots that fill it.

### Rate Limiting (Upstash Redis)

Implemented in `src/lib/inquiries/upstash-rate-limit.ts`.

- **Strategy:** Fixed-window counter in Upstash Redis. Key: `rl:contact-inquiry:{hashed_ip}` (hashed, never raw IP).
- **Limit:** 5 submissions per IP per 10-minute window.
- **Fallback:** If `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are not set, falls back to the in-memory limiter (`src/lib/rate-limit.ts`). This is per-process and not shared across serverless instances — document to operators that the in-memory fallback is local-dev only.
- **Redis error behavior:** Fail **closed** (treat as rate-limited). This is the safer default: a broken rate limiter that allows unlimited submissions is worse than a temporary hard limit. Turnstile remains the primary protection on the happy path.
- To change to "fail open on Redis error", set `REDIS_FAIL_OPEN = true` in `upstash-rate-limit.ts` and document the decision.

Rate-limit targets (current):

- Contact form submissions by hashed IP.

Planned (follow-up):

- Contact form submissions by email.
- Login attempts.
- Password reset requests.
- File upload attempts.

Do not store raw IP addresses unless the client explicitly approves the compliance posture. Prefer a salted hash for abuse controls.

## IP Address Hashing (`ip_hash`)

Implemented in `src/lib/inquiries/actions.ts` via `saltedIpHash()`.

- Raw IP is **never** stored.
- Hash is `SHA-256(IP_HASH_PEPPER + ip)`.
- **`IP_HASH_PEPPER`** env var (server-only, not `NEXT_PUBLIC_`):
  - Must be set in production. Missing → submission fails safely with a server error before storing inquiry data.
  - Operators: must set `IP_HASH_PEPPER` in the production environment. Generate one with `openssl rand -hex 32`.
- The rate-limit key also uses the salted hash, so raw IPs never appear in Redis.

## File Upload Security

Allowed inquiry attachment types:

- PDF
- DOC
- DOCX
- PNG
- JPG/JPEG
- WebP

Current UI mentions 10MB per file. Keep 10MB as the initial maximum unless the client approves a different limit.

Requirements:

- Validate file extension and actual mime type.
- Store uploaded inquiry files in a private Supabase Storage bucket (`inquiry-files`).
- Use short-lived signed URLs (60 s) for dashboard access.
- Record `scan_status = pending`.
- Block files that fail validation.
- Do not render uploaded documents inline without sanitization.
- Images used publicly must include alt text before publish.

### AV Scanning Decision (Phase 5A)

**No fake AV scanner is implemented.** Files are stored with `scan_status = 'pending'` and no real scan is performed.

**Decision:** The admin UI currently shows files accessible via signed URL. Until real AV is wired, this is acceptable because:
1. Files are uploaded by anonymous members of the public but **only accessible** to authenticated admins with `canManageInquiries`.
2. No files are served publicly.
3. The signed URL window is 60 seconds.

**Recommended AV workflow (follow-up):**
- Use Supabase Storage webhooks or a background Edge Function to trigger ClamAV or a commercial scan API (e.g. MetaDefender) after upload.
- Update `scan_status` in `inquiry_files` to `clean` or `flagged`.
- Gate the admin download button on `scan_status = 'clean'`.
- Quarantine (rename/move) flagged files in Storage; do not delete them immediately.
- This requires a background job or Edge Function; it is out of scope for Phase 5A.

**If the client explicitly accepts the current posture**, update this section to note the approval date and reviewer.

### Proposed Schema Change (no migration applied in Phase 5A)

If a quarantine workflow is added later, consider:

```sql
-- Add to inquiry_files table
ALTER TABLE public.inquiry_files ADD COLUMN IF NOT EXISTS scan_flagged_at timestamptz;
ALTER TABLE public.inquiry_files ADD COLUMN IF NOT EXISTS scan_note text;
```

## Resend Inquiry Notifications

Implemented in `src/lib/inquiries/notify.ts`.

- Sends a minimal HTML + plain-text email to `LEAD_NOTIFICATION_EMAIL` when a new inquiry is created.
- Uses the Resend REST API directly — no SDK dependency.
- The `sendInquiryNotification()` call is awaited after the inquiry is created so serverless runtimes reliably attempt delivery. Email failure does **not** fail the inquiry submission.
- Missing env vars (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `LEAD_NOTIFICATION_EMAIL`) → logs a warning, returns `{ ok: false, skipped: true }`.
- Resend API error or network timeout → logs a warning, returns `{ ok: false, skipped: false }`.
- **Client autoresponder is not implemented.** Follow-up: once the `RESEND_FROM_EMAIL` domain is verified and the team is happy with the notification template, add an autoresponder. Risk is low but it requires care to avoid accidentally sending to bad addresses; out of scope for Phase 5A.

## XSS And CSRF

XSS:

- Escape rendered text by default.
- Sanitize rich-text/Markdown content.
- Disallow arbitrary HTML from admin content unless a sanitizer is in place.
- Do not inject untrusted values into `dangerouslySetInnerHTML`.

CSRF:

- For cookie/session-backed mutations, use server-side CSRF protection.
- For Supabase token-based APIs, still validate origin and authorization on sensitive mutations.

## Secrets

No secrets in code. No `.env` commits.

Current `.env.example` inventory:

```text
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_JWT_SECRET=
IP_HASH_PEPPER=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
LEAD_NOTIFICATION_EMAIL=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
NEXT_PUBLIC_GA4_MEASUREMENT_ID=
NEXT_PUBLIC_CLARITY_PROJECT_ID=
NEXT_PUBLIC_VERCEL_ANALYTICS_ENABLED=
SHEET_EXPORT_SECRET=
STORAGE_PRIVATE_BUCKET=
STORAGE_PUBLIC_BUCKET=
```

Only `NEXT_PUBLIC_*` variables may be exposed to the browser.

## Retention / Privacy

**Recommended retention rules (not auto-enforced in Phase 5A — document only):**

| Data | Recommended retention | Rationale |
|------|-----------------------|-----------|
| Inquiry rows | 24 months from `created_at` | GDPR / typical B2B inquiry lifecycle |
| `inquiry_files` (Storage) | Same as inquiry row — delete together | Tied to the inquiry |
| `inquiry_files` (table rows) | Same as inquiry row | FK cascades if inquiry is deleted |
| Audit log entries | 36 months | Compliance / forensics |
| `user_agent` column | Anonymize or delete with inquiry row | PII-adjacent |

**Implementation (Phase 6 / follow-up):**
- A scheduled Supabase Edge Function or pg_cron job to delete inquiries (and cascade to files and Storage) older than the retention window.
- A UI or admin action to manually delete an inquiry on data-subject request.
- Do not auto-delete before the team approves the retention window with the client.

## Cookie Consent And GDPR

Current state:

- `CookieBanner` stores `sanad_cookie = accepted|declined` in localStorage.
- Analytics tools are not wired yet.

Target posture:

- Essential cookies/storage are always allowed.
- GA4, Microsoft Clarity, and Vercel Analytics load only after consent.
- Decline must prevent analytics and marketing scripts from loading.
- Privacy and Cookie pages must match real behavior after integrations are added.
- Provide a path to access/delete inquiry data.
- Define retention periods for inquiries, uploaded files, audit logs, and analytics exports.

## Audit Logging

Write `audit_log` records for:

- User/role changes.
- Content create/update/delete/publish/archive.
- Project theme changes.
- Inquiry status changes.
- Inquiry exports.
- Settings changes.
- File deletion or sensitive file access where feasible.

Do not log secrets, raw file contents, or full personal data snapshots unless redacted.
