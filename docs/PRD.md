# Reconciled PRD

> Historical requirements reconciliation captured before implementation. Status labels below describe that baseline and are not current. See [`../PROJECT_STATE.md`](../PROJECT_STATE.md) for verified current status.

Source: `C:\Users\MoNaser\Desktop\_Projects\sanadproduction__old\PRD.md`

This document preserves the original PRD scope and annotates it against the current codebase. Requirements are not deleted. Status labels:

- **Built static**: Present in the current visitor UI with hardcoded content.
- **Prototype**: Present visually or client-side only, not production-backed.
- **Not built**: Required by PRD but not implemented.
- **Deferred/optional**: Still in scope only if approved for a later phase.
- **Decision locked**: Scope decision from the orchestrator brief.

## Project Overview

Original product: a professional, interactive digital platform for an agency specializing in web design/development, mobile app design/development, graphic design, and brand identity.

Reconciled state:

- **Built static**: The baseline app was a polished English visitor UI for the agency now branded Qatra.
- **Not built**: Production backend, CMS/admin, data persistence, auth, i18n, integrations, and reporting.
- **Decision locked**: Continue from the static UI shell instead of restarting. Backfill i18n, Supabase foundation, data wiring, admin, integrations, QA, and deployment.

## 1. Visitor-Facing Interface

### 1.1 Homepage

Requirements:

- Short, strong agency introduction.
- Core services display.
- Curated best projects.
- Work process section.
- Brief testimonials.
- Achievement figures.
- Clear CTAs.

Reconciled status:

- **Built static**: `/` includes hero, services, stats, featured work, process, testimonials, pricing preview, and contact CTA.
- **Not built**: Content is not data-driven. Stats and featured content are hardcoded.

### 1.2 Services Page

Requirements:

- Service explanations.
- Related work examples.
- Execution steps and request button.
- Core services and sub-services: UI/UX, Branding, Landing Pages, E-commerce, Website Redesign.

Reconciled status:

- **Built static**: `/services` exists.
- **Not built**: Services are not editable in an admin dashboard and are not linked to database records or related projects.

### 1.3 Portfolio

Requirements:

- Comprehensive work gallery.
- Dynamic filtering by type.
- Project cards with image, name, service type, description, and project colors.
- Smooth browsing experience.

Reconciled status:

- **Built static/prototype**: `/portfolio` has client-side filtering and hardcoded project cards.
- **Built static**: Three case studies exist: Miso & Morning, Haven & Hill, Signal Vault.
- **Prototype**: Some portfolio cards are placeholders linking to `/contact`.
- **Not built**: Filters and cards are not database-driven.

### 1.4 Project Detail / Case Study

Requirements:

- Project story: client/idea, problem, goal, solution.
- Agency role, services, result.
- Images/videos and testimonial.
- Meta info.
- Related projects.
- Conversion CTAs.
- Dynamic Visual Immersion.

Reconciled status:

- **Built static**: `/work/miso`, `/work/haven`, and `/work/signal` include case-study layouts, facts, story sections, gallery placeholders, results, testimonials, related projects, and CTAs.
- **Prototype**: Dynamic Visual Immersion is hardcoded per case study with CSS custom properties and a manual toggle.
- **Not built**: Project content, media, related projects, testimonials, and theme values are not admin-managed.

### 1.5 Process Page

Requirement:

- Explain initial consultation, requirements, planning, design, development, review, delivery, and support.

Reconciled status:

- **Built static**: `/process` exists.
- **Not built**: Content is not data-driven or bilingual.

### 1.6 About Page

Requirement:

- Agency introduction, vision, philosophy, differentiators, client types, team, achievement figures.

Reconciled status:

- **Built static**: `/about` exists.
- **Not built**: Agency data, team, and achievement figures are not admin-managed.

### 1.7 Testimonials And Trust

Requirements:

- Testimonials.
- Client logos.
- Results.
- Before/after comparisons.
- Achievement figures.

Reconciled status:

- **Built static**: Testimonials appear through `Testimonials` and `/testimonials`.
- **Built static**: Results and stats appear in case studies and home.
- **Not built**: Testimonials, logos, and trust elements are not database-managed.
- **Not built**: Before/after comparison management is not implemented.

### 1.8 Contact Page

Requirements:

- Detailed project request form: name, email, phone, company, service type, description, budget, timeline, references, file upload.
- Direct contact buttons.
- Spam/bot protection.
- File upload limits and security scan.
- UTM/lead-source capture.

Reconciled status:

- **Built static/prototype**: `/contact` includes a detailed form, direct WhatsApp/email/Instagram-style links, UTM/referrer hidden fields, honeypot, and file input.
- **Prototype**: Client-side validation and local success message only.
- **Not built**: No server submission, persistence, email notification, Turnstile, rate limiting, storage, scan, or real upload handling.
- **Decision locked**: Use Cloudflare Turnstile plus honeypot, and Upstash Redis rate limiting.

### 1.9 Supporting Pages

Requirements:

- Custom 404/500.
- FAQ.
- Legal pages: Privacy, Terms, Cookie Policy.
- Blog optional/later.

Reconciled status:

- **Built static**: 404, 500, FAQ, Privacy, Cookie Policy, Blog index, and one blog post exist.
- **Code disagreement**: Footer links to `/terms`, but no Terms page exists.
- **Decision locked**: Blog is no longer later-only; the UI exists and should be data-backed in the platform phase.

## 2. Dynamic Visual Immersion

Requirements:

- Auto-apply project color identity on case-study entry.
- Affect backgrounds, text, buttons, accents, and controllable nav influence.
- Smooth transitions.
- Revert to agency default on exit.
- Fallback to agency default colors.
- WCAG AA contrast guarantee.
- Responsive and compatible with future light/dark support.
- Implement with CSS variables.

Reconciled status:

- **Prototype**: CSS variables exist in `sanad.css`.
- **Prototype**: `ThemeToggle` applies and removes theme variables.
- **Prototype**: Smooth transitions are present through CSS.
- **Not built**: Automatic admin-controlled activation, nav control, contrast gate, publish blocking, and database persistence.
- **Decision locked**: Store per-project theme colors in Supabase and feed them into CSS variables with agency defaults as fallback.

## 3. Admin Dashboard

All Section 3 requirements are **not built**.

### 3.1 Project And SEO Management

Required. Not built.

Target:

- Project CRUD.
- Project story fields.
- Featured project controls.
- Slug/meta/OG fields.
- Site-wide SEO defaults.

### 3.2 Draft / Publish System

Required. Not built.

Decision locked:

- Use `publish_state = draft | published | hidden | archived`.

### 3.3 Per-Project Color Identity Management

Required. Not built.

Decision locked:

- Store primary, secondary, background, text, button, and button-text colors per project.

### 3.4 Color Identity Preview

Required. Not built.

Target:

- Desktop/mobile mockup.
- Contrast warning or publish block.
- Reset and save draft.

### 3.5 Media Management

Required. Not built.

Target:

- Upload media.
- Set cover image.
- Order galleries.
- Captions and alt text.
- Validation.

### 3.6 Automated Media Pipeline

Required. Not built.

Target:

- Supabase Storage image transforms for thumbnails/previews.
- Upload limits and warnings.
- Defer heavy video transcoding unless approved.

### 3.7 Services Management

Required. Not built.

### 3.8 Testimonials Management

Required. Not built.

### 3.9 Agency Data And Developer Rights

Required. Not built.

Current code:

- Footer hardcodes `Developed by MoNaser`.

Target:

- Admin-managed developer-credit toggle in `site_settings`.

### 3.10 Multilingual Content Management

Required. Not built.

Decision locked:

- i18n happens next, before backend.
- Routes: `/en/...` and `/ar/...`.
- English is default, canonical, LTR, and fallback.
- Arabic is secondary and RTL.
- No hardcoded strings after i18n refactor.
- Tailwind/CSS must use logical direction-aware utilities/properties.
- Database fields use English/Arabic parallel columns with English fallback.

### 3.11 Inquiries And Project Requests

Required. Not built.

Decision locked:

- Status enum: `new`, `replied`, `qualified`, `in-progress`, `rejected`, `converted`.

### 3.12 Lead Notification System

Required. Not built.

Decision locked:

- Use Resend and React Email.

### 3.13 Users And Permissions

Required. Not built.

Decision locked:

- Roles: admin, editor, sales, viewer.

### 3.14 Analytics And Reports

Required. Not built.

Decision locked:

- Use GA4, Microsoft Clarity, and Vercel Analytics behind cookie consent.
- Use database views/RPCs for dashboard aggregation.

### 3.15 Data Exporting

Required. Not built.

Decision locked:

- Use SheetJS for CSV/Excel.

### 3.16 Activity Log

Required. Not built.

Decision locked:

- Use `audit_log` table.

## 4. Non-Functional Requirements

### 4.1 Performance

Requirements:

- Core Web Vitals targets.
- Lighthouse at least 90.
- Lazy images/videos.
- CDN/caching.
- Reduced JS/CSS.

Reconciled status:

- **Partially built static**: Next/Vercel target stack supports CDN and optimization.
- **Not verified**: No performance audit was run for this docs task.
- **Not built**: Data-backed ISR, storage transforms, and media pipeline.

### 4.2 Technical SEO

Requirements:

- Sitemap.
- Robots.
- Canonical links.
- `hreflang`.
- JSON-LD: Organization, CreativeWork, Review, BreadcrumbList.
- Site-wide SEO settings.
- Clean URLs.

Reconciled status:

- **Partially built static**: Many pages export `metadata` with titles/descriptions/canonicals.
- **Not built**: Sitemap route, robots route, `hreflang`, JSON-LD, and admin-managed SEO defaults.
- **Decision locked**: Add `hreflang` between `/en` and `/ar`.

### 4.3 Accessibility

Requirements:

- WCAG 2.1 AA.
- Keyboard navigation.
- Screen-reader support.
- Alt text.
- Sufficient contrast.

Reconciled status:

- **Partially built static**: Semantic pages and some ARIA labels exist.
- **Not verified**: No accessibility audit was run.
- **Not built**: DVI contrast enforcement and admin alt-text workflow.

### 4.4 Security

Requirements:

- HTTPS.
- Spam/bot protection.
- Rate limiting.
- Upload validation/scanning.
- Secure dashboard auth with admin 2FA.
- Input validation and injection/XSS protection.
- Secure storage/password hashing.

Reconciled status:

- **Prototype**: Honeypot and client validation exist.
- **Not built**: Auth, RLS, server validation, Turnstile, Upstash, secure upload flow, 2FA, and backend security controls.

### 4.5 Privacy And Compliance

Requirements:

- Privacy Policy.
- Cookie Consent before tracking.
- GDPR posture.
- Retention policy.

Reconciled status:

- **Built static**: Privacy and Cookie pages exist.
- **Prototype**: Cookie banner stores local accept/decline.
- **Not built**: Analytics gating because analytics is not integrated yet.
- **Not built**: Formal retention policy in backend/admin.

### 4.6 Responsive And Compatibility

Requirements:

- Mobile-first.
- Modern browsers.

Reconciled status:

- **Built static**: CSS includes responsive breakpoints and mobile drawer navigation.
- **Not verified**: No browser smoke check was run for this docs task.

### 4.7 Analytics And Tracking

Requirements:

- GA4.
- Conversion tracking.
- Event tracking.
- Microsoft Clarity.
- UTM/lead-source tracking.
- Cookie-consent gate.

Reconciled status:

- **Prototype**: Contact forms capture UTM/referrer into hidden fields.
- **Not built**: GA4, Clarity, Vercel Analytics, conversion events, and consent-gated script loading.

## 5. Technology Stack And Infrastructure

### 5.1 Frontend

Original:

- Next.js.
- Tailwind CSS.
- Framer Motion.
- `next-intl`.

Reconciled status:

- **Built**: Next.js App Router, React, TypeScript, Tailwind v4.
- **Not installed**: `next-intl`, Framer Motion.
- **Decision locked**: Add `next-intl` next. Defer Framer Motion until required.

### 5.2 Backend, Database, Auth, Storage

Original:

- Supabase Postgres, Auth, RLS, Storage.

Reconciled status:

- **Not built**.
- **Decision locked**: Supabase remains the single source of truth.

### 5.3 Hosting And Deployment

Original:

- Vercel.

Reconciled status:

- **Not configured in docs evidence**.
- **Decision locked**: Use Vercel plus Supabase.

### 5.4 Media Pipeline

Original:

- Next Image plus Supabase Storage transforms.

Reconciled status:

- **Not built**.
- **Decision locked**: Use Supabase Storage transforms for thumbnails/previews. Defer heavy video processing unless approved.

### 5.5 Email And Notifications

Original:

- Resend and React Email.

Reconciled status:

- **Not built**.

### 5.6 Form Protection

Original:

- Cloudflare Turnstile plus honeypot.
- Upstash Redis.

Reconciled status:

- **Prototype**: Honeypot exists.
- **Not built**: Turnstile and Upstash.

### 5.7 Analytics And Tracking

Original:

- GA4, Microsoft Clarity, Vercel Analytics behind cookie consent.

Reconciled status:

- **Not built**.

### 5.8 Technical SEO

Original:

- Next.js sitemap, robots, canonicals, `hreflang`, JSON-LD.

Reconciled status:

- **Partially built static**: Metadata/canonical fields on many pages.
- **Not built**: Sitemap, robots, `hreflang`, JSON-LD.

### 5.9 Cookie Consent

Original:

- Lightweight cookie-consent library such as `vanilla-cookieconsent`.

Reconciled status:

- **Prototype**: Custom `CookieBanner`.
- **Decision made**: Keep custom banner unless it becomes insufficient for consent categories and script gating.

### 5.10 Data Export

Original:

- SheetJS.

Reconciled status:

- **Not built**.

## Appendix: Assumptions And Locked Decisions

### Language URL Structure

Decision locked:

- Use subdirectories `/en/` and `/ar/`.
- English is default and canonical.
- English uses LTR.
- Arabic uses RTL.
- English fallback when Arabic is missing.
- Redirect `/` to `/en`.
- Emit `hreflang` links.

### Blog And FAQ

Original:

- Blog and FAQ may be deferred.

Reconciled:

- **Built static**: FAQ and blog UI already exist.
- **Decision locked**: Treat them as current UI that must be i18n/data-backed, not as untouched optional scope.

### GDPR

Original:

- Included as a precaution; mandatory for EU targeting.

Reconciled:

- Keep GDPR posture in privacy/security docs because the site collects personal data and files.

### Workflow

Decision locked:

- Solo developer plus AI agents.
- Use adapted MASTER_PROMPT.
- Keep major phase gates and independent review.
- Lighten team-only ceremony.
- Production plus preview environments by default; staging optional.

## Reconciliation Summary

Current project is ahead of the PRD on visitor UI, FAQ, and blog presentation, but behind the PRD on platform capability. The next work should not redesign the visitor site first; it should make the existing UI multilingual, data-backed, secure, editable, measurable, and deployable.
