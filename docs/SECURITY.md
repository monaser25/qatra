# Security

## Current State

The current repository has no backend, auth, RLS, server validation, file scanning, or real rate limiting. The contact forms implement client-side validation, a honeypot field, and local success UI only.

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

## Form Spam Protection

Use:

- Cloudflare Turnstile.
- Honeypot field.
- Upstash Redis rate limits.
- Server-side validation.

Rate-limit targets:

- Contact form submissions by IP hash.
- Contact form submissions by email.
- Login attempts.
- Password reset requests.
- File upload attempts.

Do not store raw IP addresses unless the client explicitly approves the compliance posture. Prefer a salted hash for abuse controls.

## File Upload Security

Allowed inquiry attachment types:

- PDF
- DOC
- DOCX
- PNG
- JPG/JPEG
- WebP
- ZIP

Current UI mentions 10MB per file. Keep 10MB as the initial maximum unless the client approves a different limit.

Requirements:

- Validate file extension and actual mime type.
- Store uploaded inquiry files in a private Supabase Storage bucket.
- Use short-lived signed URLs for dashboard access.
- Record `scan_status`.
- Block files that fail validation.
- Do not render uploaded documents inline without sanitization.
- Images used publicly must include alt text before publish.

If malware scanning is not available in the first backend pass, store files as `scan_status = pending` and prevent download until a scan strategy is implemented or explicitly accepted.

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

Planned `.env.example` inventory:

```text
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_JWT_SECRET=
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
