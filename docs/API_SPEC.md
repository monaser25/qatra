# API Spec

## Scope

No API layer exists in the current codebase. Contact forms, portfolio filters, blog search UI, and newsletter signup are client-side prototypes. This spec defines the data-access contract for the next implementation phases.

## Data Access Rules

### Strict Selects

Never use `select *`. Every query must request explicit columns required by the route or component.

Example column intent for a portfolio card:

```text
id, slug, title_en, title_ar, subtitle_en, subtitle_ar, theme_primary, theme_background, cover_media_id, state
```

### Pagination

Default page size:

```text
20
```

Hard maximum:

```text
100
```

Any request above 20 needs a specific reason in the calling code or feature design.

All list endpoints/data loaders must support:

- `page`
- `pageSize`
- sort field allowlist
- direction allowlist
- relevant filters

### No N+1

Fetch related data with relational Supabase queries, joins, views, or RPCs. Do not fetch a list and then run one query per item for services, media, testimonials, or authors.

### Aggregation

Dashboard totals and reports must be computed in Postgres views/RPCs, not in client components.

### Storage Transforms

Use Supabase Storage image transformations for thumbnails and previews. Public pages should not download original uploads when a transformed size is enough.

## Locale Resolution

Inputs:

```text
locale = en | ar
```

Rules:

- English fields are the source of truth and required for publishable content.
- Arabic fields are optional.
- When `locale = ar`, return Arabic field values when present; otherwise return English values.
- Slugs remain shared across locales unless a future SEO decision changes this.

## Response Shape

Use a consistent shape for internal route handlers, server actions, and Edge Function responses.

Success:

```json
{
  "ok": true,
  "data": {},
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 0
  }
}
```

Error:

```json
{
  "ok": false,
  "error": {
    "code": "validation_error",
    "message": "The submitted data is invalid.",
    "fields": {
      "email": "Enter a valid email address."
    }
  }
}
```

Error codes:

- `validation_error`
- `unauthorized`
- `forbidden`
- `not_found`
- `rate_limited`
- `spam_check_failed`
- `upload_rejected`
- `conflict`
- `internal_error`

## Public Data Flows

### Homepage

Fetch:

- Featured services
- Featured projects
- Featured testimonials
- Public agency settings

Rendering:

- SSG initially.
- ISR after Supabase data wiring.

### Portfolio

Fetch:

- Published projects.
- Cover media.
- Linked services/categories.
- Theme summary fields for cards.

Filters:

- Service/category.
- Featured.
- Year if needed later.

Rendering:

- ISR.
- Client-side filter can remain for small lists, but the data source must be Supabase.

### Case Study

Fetch by slug:

- Project details.
- Linked services.
- Ordered media.
- Related published projects.
- Linked testimonial.
- Theme fields.

Rendering:

- ISR.
- 404 for missing or unpublished slugs.

### Blog

Fetch:

- Published posts.
- Featured post.
- Categories.

Rendering:

- ISR.

### Contact Form

Current code:

- Client validation only.
- Hidden UTM/referrer capture.
- Honeypot field.
- Local success message.
- File input on full contact page.

Target flow:

1. Client validates required fields.
2. Honeypot must remain empty.
3. Turnstile token is verified server-side.
4. Rate limit checks IP/email/session fingerprint through Upstash.
5. Server validates and sanitizes input.
6. Attach UTM, referrer, lead source, and hashed IP.
7. Store inquiry in Supabase.
8. Store validated attachments through Supabase Storage.
9. Trigger email notification and client confirmation.
10. Return consistent success/error response.

## Admin Data Flows

### Auth

- Supabase Auth controls sessions.
- `profiles.role` controls dashboard permissions.
- Admin users must enable 2FA.

### Content Management

Admin/editor can manage:

- Projects
- Project media
- Services and sub-services
- Testimonials
- Blog posts
- Public safe site settings

All content mutations:

- Validate client and server side.
- Write audit log rows for create/update/delete/publish actions.
- Enforce publish-state rules.
- Validate Dynamic Visual Immersion contrast before publishing a project.

### Inquiries

Admin/sales can:

- List/filter inquiries.
- Update status.
- Assign owner.
- Add notes.
- Download allowed files.
- Export filtered reports.

Viewer can read if granted. Editor has no default inquiry write access.

### Reports

Use views/RPCs for:

- Inquiry counts by status.
- Conversion rate.
- Most requested services.
- Recent lead-source breakdown.
- Content counts by state.

## Edge Functions

### `submit-inquiry`

Purpose:

- Validate contact form submissions.
- Verify Turnstile.
- Enforce rate limits.
- Create inquiry rows.
- Prepare signed upload handling or attach uploaded file references.

Secrets:

- Supabase service role key.
- Turnstile secret.
- Upstash credentials.

### `send-lead-email`

Purpose:

- Send management notification.
- Send client confirmation.
- Mark notification status in metadata if needed.

Provider:

- Resend.
- React Email templates.

### `process-media`

Purpose:

- Validate uploaded media.
- Store metadata.
- Trigger or record image transformations.
- Reject unsupported mime types or oversize files.

Notes:

- Supabase Storage transforms should handle thumbnail/previews where possible.
- If video processing becomes complex, defer heavy video transcoding or use a dedicated service only after approval.

### `export-inquiries`

Purpose:

- Generate CSV/Excel exports for filtered inquiries.
- Use SheetJS.
- Restrict to admin/sales.
- Log export events in `audit_log`.

### `analytics-consent-event`

Purpose:

- Optional server-side record of cookie consent changes if needed for compliance.
- Do not block the UI on this call.

## Validation

Client validation improves UX only. Server validation is authoritative.

Validate:

- Required fields.
- Email format.
- URL format for references.
- Service allowlist or service ID.
- File type and size.
- Message length limits.
- Budget/timeline allowed values.
- Locale values.
- Publish-state transitions.
- Hex color values and contrast.

## Caching

Public content:

- SSG/ISR with tag-based or path-based revalidation after content updates.

Admin data:

- No public caching.
- React Query/SWR with role-appropriate stale times.

Sensitive data:

- Never cache inquiry details or file URLs publicly.
- Use short-lived signed URLs for private files.
