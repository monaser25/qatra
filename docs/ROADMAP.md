# Roadmap

> Historical implementation plan retained for context. Milestone statements below are not current status; see [`../PROJECT_STATE.md`](../PROJECT_STATE.md).

This roadmap starts from the current state: static visitor UI exists; backend, i18n, admin, and integrations do not.

## Phase 0: Project Foundation Docs

Status: done when this docs set is accepted.

Deliverables:

- `docs/PROJECT_CONTEXT.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE.md`
- `docs/API_SPEC.md`
- `docs/SECURITY.md`
- `docs/DEPLOYMENT.md`
- `docs/ROADMAP.md`
- `docs/PRD.md`

Satisfies:

- Adapted MASTER_PROMPT Phase 2 documentation requirement.
- PRD reconciliation against current static UI.

## Phase 1: i18n Refactor

Deliverables:

- Add `next-intl`.
- Move public routes under `[locale]`.
- Redirect `/` to `/en`.
- Add `/en/...` and `/ar/...` URL structure.
- Set English as canonical/default/fallback.
- Set Arabic as RTL.
- Replace hardcoded UI strings with translation keys.
- Add `messages/en.json` and `messages/ar.json`.
- Convert new layout work to logical utilities/properties.
- Replace `SiteNav` AR/EN stub with real locale switcher.
- Emit `hreflang` links.

Satisfies:

- PRD 3.10 Multilingual Content Management foundation.
- PRD 4.2 `hreflang` requirement.
- PRD 4.3 accessibility direction/semantic groundwork.
- MASTER_PROMPT Phase 4 localization.

## Phase 2: Supabase Foundation

Deliverables:

- Create Supabase project under client billing.
- Add schema migrations for enums/tables/indexes.
- Enable RLS on every table.
- Add policies for admin/editor/sales/viewer/public.
- Add Supabase client/server helpers.
- Add `profiles` role model.
- Add Storage buckets for public media and private inquiry files.
- Add seed data matching current static UI.
- Add `.env.example`.

Satisfies:

- PRD 5.2 backend/database/auth/storage.
- PRD 3.13 users and permissions.
- MASTER_PROMPT Phase 5 security foundation.
- MASTER_PROMPT Phase 6 database foundation.

## Phase 3: Wire Public UI To Data

Deliverables:

- Convert home featured services/projects/testimonials to Supabase data.
- Convert services page to data-backed content.
- Convert portfolio filters/cards to published projects/services.
- Replace three hardcoded case-study routes with `/work/[slug]`.
- Load Dynamic Visual Immersion colors from project records.
- Convert blog index and post route to data-backed ISR.
- Preserve existing visual design while moving strings/content to data and messages.
- Add English fallback for Arabic content fields.

Satisfies:

- PRD 1.1 through 1.7.
- PRD 1.9 blog, now treated as built UI and data-backed platform feature.
- PRD 2 Dynamic Visual Immersion public behavior.
- MASTER_PROMPT Phase 7 data-access rules.
- MASTER_PROMPT Phase 10 rendering strategy.

## Phase 4: Admin Dashboard

Deliverables:

- Authenticated admin shell.
- Role-aware navigation.
- Projects CRUD.
- Project publish-state workflow.
- Per-project SEO fields.
- Dynamic Visual Immersion editor and preview.
- Media management for project galleries.
- Services and sub-services management.
- Testimonials management.
- Blog post management.
- Agency/site settings management.
- Developer credit toggle.
- Users and permissions management.
- Audit log.

Satisfies:

- PRD 3.1 through 3.10.
- PRD 3.13.
- PRD 3.16.
- PRD 4.2 site-wide SEO settings.

## Phase 5: Inquiries, Mail, Spam, Analytics, SEO, Media, Export

Deliverables:

- Real contact submission flow.
- Turnstile verification plus honeypot.
- Upstash rate limiting for forms and login.
- Inquiry board with statuses: `new`, `replied`, `qualified`, `in-progress`, `rejected`, `converted`.
- Inquiry notes and assignment.
- File upload validation and private storage.
- Resend notification to management.
- Resend confirmation to client.
- Priority flagging for high-value requests.
- GA4, Microsoft Clarity, and Vercel Analytics gated by cookie consent.
- Sitemap, robots, canonical links, `hreflang`, and JSON-LD.
- Media processing/validation flow.
- CSV/Excel export with SheetJS.

Satisfies:

- PRD 1.8 contact page and form requirements.
- PRD 3.11 inquiries.
- PRD 3.12 lead notifications.
- PRD 3.14 analytics and reports.
- PRD 3.15 data export.
- PRD 4.1 performance image handling.
- PRD 4.2 technical SEO.
- PRD 4.4 security.
- PRD 4.5 privacy/compliance.
- PRD 4.7 analytics/tracking.
- PRD 5.5 through 5.10.

## Phase 6: QA And Production Hardening

Deliverables:

- Build and lint gates passing.
- Accessibility pass against WCAG 2.1 AA.
- Keyboard navigation pass.
- Contrast checks, including DVI themes.
- Form abuse testing.
- RLS policy review.
- Public route metadata review.
- Performance pass for Core Web Vitals.
- Confirm no `select *`.
- Confirm pagination and no N+1 data flows.
- Confirm analytics consent behavior.
- Confirm private uploads are inaccessible publicly.

Satisfies:

- PRD 4 Non-Functional Requirements.
- MASTER_PROMPT Phase 9 QA.
- MASTER_PROMPT Phase 10 production readiness.

## Phase 7: Production Deploy

Deliverables:

- Vercel production deployment.
- Supabase production configuration.
- Production domain and HTTPS.
- Environment variables configured.
- Backup and rollback process confirmed.
- Production smoke check by orchestrator/client.
- Release tag if requested.

Satisfies:

- PRD 5.3 hosting and deployment.
- MASTER_PROMPT Phase 11 deployment.

## Phase 8: Handover

Deliverables:

- README/setup guide.
- Admin guide.
- Content editing guide.
- Deployment guide.
- Environment variable guide.
- Backup/restore guide.
- Known limitations and optional deferred items.

Satisfies:

- MASTER_PROMPT Phase 12 handover.
