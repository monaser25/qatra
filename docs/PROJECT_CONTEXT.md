# Project Context

> Historical baseline captured before the Supabase/i18n/admin implementation. It is retained for planning context, not as a description of the current code. See [`../PROJECT_STATE.md`](../PROJECT_STATE.md) for verified current status.

## Product

Qatra is a creative agency portfolio platform for web design and development, mobile app design and development, graphic design, brand identity, social media, and marketing strategy.

The product goal is to convert visitors into qualified leads while showing agency work through a distinctive case-study experience. The signature feature is **Dynamic Visual Immersion**: each case-study page can inherit a project's own color identity across backgrounds, accents, buttons, and selected navigation behavior.

## Current State

This repository currently contains a **static visitor UI shell** built with:

- Next.js App Router in `src/app`
- React `19.2.4`
- Next `16.2.9`
- TypeScript
- Tailwind v4 through `@import "tailwindcss"`
- Shared design-system CSS in `src/app/sanad.css`
- Path alias imports using `@/*`

### Built

Static visitor routes exist for:

- `/`
- `/about`
- `/services`
- `/process`
- `/faq`
- `/pricing`
- `/contact`
- `/testimonials`
- `/portfolio`
- `/work/miso`
- `/work/haven`
- `/work/signal`
- `/blog`
- `/blog/why-brands-say-less`
- `/privacy`
- `/cookies`
- `not-found.tsx` for 404
- `error.tsx` for runtime error UI

Shared UI exists for:

- `SiteNav`
- `SiteFooter`
- `CookieBanner`
- `ScrollReveal`
- `ContactForm`
- `FullContactForm`
- `Testimonials`
- `FaqAccordion`
- `CountUp`
- `SolidNavFlag`

Dynamic Visual Immersion exists as a prototype only on case-study pages:

- Each case-study page passes hardcoded theme values to `ThemeToggle`.
- `ThemeToggle` writes CSS custom properties to `document.documentElement`.
- `sanad.css` consumes variables such as `--theme`, `--theme-d`, `--theme-soft`, `--theme-bg`, and `--theme-ink`.
- The implementation has a manual on/off toggle.
- There is no admin-controlled color editing, persistence, validation, or WCAG contrast gate yet.

The visitor pages use hardcoded English content. The blog exists even though the original PRD marked it as optional or later phase.

### Not Built

The following PRD scope is not implemented yet:

- Supabase project, database, Auth, RLS, Storage, Edge Functions
- Admin dashboard and all PRD Section 3 admin subsections
- Data-driven content for services, projects, testimonials, blog posts, settings, and inquiries
- i18n routing, translations, Arabic RTL support, fallback behavior, and `hreflang`
- Real contact-form submission, persistence, notifications, upload handling, and server validation
- Cloudflare Turnstile integration
- Upstash Redis rate limiting
- Resend and React Email
- GA4, Microsoft Clarity, and Vercel Analytics wiring behind cookie consent
- Sitemap, robots route, JSON-LD, and complete canonical/hreflang strategy
- Media processing pipeline
- CSV/Excel export
- Admin 2FA, RBAC, audit log, reports, or analytics dashboard

### Current Code Gaps To Track

- `SiteNav` includes an AR/EN button, but it only toggles local button text and title. It does not route to Arabic pages, load translations, or set document direction.
- `layout.tsx` sets `<html lang="en">` globally.
- The footer links to `/terms`, but no `src/app/terms/page.tsx` route exists.
- The contact forms show local success messages but do not submit to a backend.
- Privacy and Cookie pages claim analytics only loads after consent, but analytics is not installed or loaded yet.
- Case studies contain placeholder media blocks and some repeated placeholder copy.

## Adapted MASTER_PROMPT Process

The methodology source is `C:\Users\MoNaser\Desktop\VIBE CODEING\MASTER_PROMPT.md`. This project uses its operating rules and phase content, adapted for a solo developer working with AI agents.

### Operating Rules Kept

- Read before writing.
- PRD is the scope contract.
- Avoid hidden assumptions.
- Keep secrets out of code.
- Use `.env.example` placeholders when environment variables are introduced.
- RLS is mandatory for Supabase tables.
- No `select *`.
- Paginate list queries.
- Avoid N+1 queries.
- Use database views/RPCs for aggregations.
- Record ADRs only for major technical decisions.
- Independent review remains required before merge, but the reviewer can be a separate agent/session.

### Ceremony Lightened

- No PR-per-tiny-change requirement for every small solo edit.
- No mandatory `develop` branch unless the orchestrator wants it.
- Production and preview are enough initially; staging is optional.
- ADRs are for stack, auth, i18n, data model, hosting, and other major decisions only.
- Phase gates still apply at meaningful project boundaries.

### Resequenced For UI-First Reality

The visitor UI was built first. The implementation sequence from today is:

1. Phase 0: Project foundation docs.
2. i18n refactor before backend.
3. Supabase foundation.
4. Wire public UI to real data.
5. Admin dashboard.
6. Integrations: mail, spam protection, analytics, SEO, media, export.
7. QA and production hardening.
8. Deploy and handover.

## Verification Rules For This Repo

For code tasks, the repository gates are:

- `npm run build`
- `npm run lint`

There is no test script. Do not start `next dev`, `next start`, `npm run dev`, or `npm run start` in this sandbox.

This documentation task is docs-only, so build and lint are intentionally not run.

## Glossary

- **Admin**: Role with full dashboard access and sensitive settings control.
- **Editor**: Role that manages public content but not users, settings, or inquiries beyond allowed scope.
- **Sales**: Role that manages inquiries/leads and internal notes only.
- **Viewer**: Read-only authenticated dashboard role.
- **Dynamic Visual Immersion**: Per-project visual theme applied to case-study pages through CSS variables.
- **DVI**: Short name for Dynamic Visual Immersion.
- **Lead / Inquiry**: A contact-form submission from a visitor.
- **Publish state**: Content lifecycle state: `draft`, `published`, `hidden`, or `archived`.
- **RLS**: Supabase/Postgres Row Level Security.
- **Canonical language**: English. It is the default and the SEO canonical source.
- **Fallback language**: English. Arabic pages fall back to English values when Arabic fields are missing.
- **Logical utilities**: Direction-aware CSS/Tailwind utilities such as `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, and `text-end`.
