# Architecture

> Historical architecture baseline retained for context. It predates the Supabase, i18n and admin implementation; see [`../PROJECT_STATE.md`](../PROJECT_STATE.md) for current architecture and status.

## Current Baseline

The app is a Next.js App Router project under `src/app`. It currently renders a static English visitor site with hardcoded page content and client-side UI enhancements. There is no backend, database, auth, storage, or i18n layer yet.

Current shared shell:

- `src/app/layout.tsx` imports global CSS, loads `Plus_Jakarta_Sans`, sets global metadata, and renders `SiteNav`, page content, `SiteFooter`, `CookieBanner`, and `ScrollReveal`.
- `src/app/globals.css` imports Tailwind v4 and `src/app/sanad.css`.
- `src/app/sanad.css` holds the shared design system, layout primitives, components, form styling, portfolio styling, case-study styling, and Dynamic Visual Immersion variables.

## Target Platform

Target architecture:

- **Frontend**: Next.js App Router, React, TypeScript, Tailwind v4.
- **i18n**: `next-intl`, subpath routing with `/en/...` and `/ar/...`.
- **Backend**: Supabase Postgres, Supabase Auth, RLS, Supabase Storage, Supabase Edge Functions.
- **Hosting**: Vercel.
- **Mail**: Resend with React Email.
- **Spam protection**: Cloudflare Turnstile plus honeypot.
- **Rate limiting**: Upstash Redis.
- **Analytics**: GA4, Microsoft Clarity, Vercel Analytics, all gated behind cookie consent.
- **Exports**: SheetJS for CSV/Excel exports.
- **Animation**: Defer Framer Motion until the existing CSS transitions are insufficient.

## Folder Direction

Keep the current `src/` structure, then evolve it by feature. Proposed structure after i18n and backend foundation:

```text
src/
  app/
    [locale]/
      layout.tsx
      page.tsx
      about/page.tsx
      services/page.tsx
      process/page.tsx
      faq/page.tsx
      pricing/page.tsx
      contact/page.tsx
      testimonials/page.tsx
      portfolio/page.tsx
      work/[slug]/page.tsx
      blog/page.tsx
      blog/[slug]/page.tsx
      privacy/page.tsx
      cookies/page.tsx
      terms/page.tsx
    admin/
      ...
    api/
      ...
    globals.css
    sanad.css
    sitemap.ts
    robots.ts
  components/
    shell/
    public/
    forms/
    admin/
  features/
    projects/
    services/
    testimonials/
    blog/
    inquiries/
    settings/
    auth/
  lib/
    supabase/
    i18n/
    validation/
    rate-limit/
    analytics/
    seo/
  messages/
    en.json
    ar.json
```

`src/app/sanad.css` can remain global during the migration. New reusable styles should gradually move toward tokens and component-level classes, but this should not block the platform foundation.

## i18n Routing Design

Canonical routing:

- `/` redirects to `/en`.
- English routes live under `/en/...`.
- Arabic routes live under `/ar/...`.
- English is default, canonical, LTR, and the fallback language.
- Arabic is secondary and RTL.

Route examples:

- `/en`
- `/ar`
- `/en/portfolio`
- `/ar/portfolio`
- `/en/work/miso`
- `/ar/work/miso`
- `/en/blog/why-brands-say-less`
- `/ar/blog/why-brands-say-less`

Implementation rules:

- No hardcoded UI strings in React components after the i18n refactor.
- Use translation keys from `messages/en.json` and `messages/ar.json`.
- Locale-aware navigation must preserve the current route when switching languages.
- Set `<html lang="en" dir="ltr">` or `<html lang="ar" dir="rtl">` from the locale layout.
- Use logical Tailwind utilities and CSS properties: `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`, `margin-inline`, `padding-inline`, `inset-inline-*`.
- Avoid physical assumptions such as `left`, `right`, `ml-*`, and `mr-*` in new layout work unless the visual direction is intentionally fixed.
- Arabic content falls back to English when an Arabic translation is missing.
- Emit `hreflang` links for English and Arabic equivalents.

SEO rules:

- English is canonical unless a page has a language-specific canonical requirement.
- Arabic pages include canonical/self alternate and `hreflang` for `en` and `ar`.
- Blog and project slugs should remain stable across locales unless a future SEO decision explicitly supports translated slugs.

## Rendering Strategy

Use rendering modes according to content volatility and authentication.

| Route type | Examples | Strategy |
| --- | --- | --- |
| Static public pages | About, Process, FAQ, Pricing, Legal | SSG |
| Public content lists | Blog index, Portfolio index | ISR once data-backed |
| Public content detail | Blog post, Case study | ISR once data-backed |
| Contact page | Contact form UI | SSG shell with server submission endpoint or Edge Function |
| Admin dashboard | Inquiries, content editing, users, settings | SSR or client fetching behind Supabase Auth |
| Auth-specific data | Admin reports, profile, audit log | SSR/client only after auth |

Client data fetching:

- Use React Query or SWR for authenticated dynamic dashboard data.
- Set sensible `staleTime` values to avoid refetching on every focus.
- Do not use broad realtime subscriptions unless there is a clear admin workflow requiring them.

## Public Data Flow

1. Public route requests locale and slug.
2. Server-side data access fetches explicit columns from Supabase.
3. Translatable fields are resolved with English fallback.
4. Page renders SSG/ISR HTML where possible.
5. Images are served through Next Image and Supabase Storage transforms for thumbnails/previews.

## Admin Data Flow

1. Supabase Auth controls session.
2. Profile role is loaded from `profiles`.
3. RLS enforces access per table.
4. Admin/editor/sales mutations go through server actions, route handlers, or Edge Functions with validation.
5. Sensitive operations write to `audit_log`.

## Dynamic Visual Immersion

Current mechanism:

- Case pages define a `themeConfig` object.
- `ThemeToggle` applies variables on `document.documentElement`.
- `sanad.css` reads the variables to style case-study UI.

Target mechanism:

- Store per-project theme fields in `projects`:
  - `theme_primary`
  - `theme_secondary`
  - `theme_background`
  - `theme_text`
  - `theme_button`
  - `theme_button_text`
  - `theme_nav_mode`
- Public case-study pages load the project theme from Supabase.
- If no project theme exists, fall back to agency defaults from `site_settings`.
- Apply colors through CSS custom properties, not generated CSS classes.
- Admin preview shows desktop and mobile mockups before publish.
- Admin publish is blocked, or at minimum warned, when key foreground/background pairs fail WCAG AA contrast.
- Theme transitions should remain CSS-variable driven and should not add heavy client JavaScript.

## Major ADRs

### ADR 1: i18n Library And URL Shape

- **Decision**: Use `next-intl` with subpath routing.
- **Alternatives**: Custom dictionary loader, framework middleware only, domain-based locales.
- **Tradeoffs**: Subpaths add routing work but make SEO, sharing, and `hreflang` explicit. Domain-based locales are more operationally complex for a two-language agency site.
- **Choice**: `/en/...` and `/ar/...`, English default and canonical, Arabic secondary RTL.

### ADR 2: Bilingual Data Model

- **Decision**: Use parallel columns for translatable content fields, such as `title_en` and `title_ar`.
- **Alternatives**: Translation tables, JSONB translation objects.
- **Tradeoffs**: Parallel columns are simple, typed, easy to query, and practical for exactly two languages. They are less flexible if many more languages are added later.
- **Choice**: Parallel columns with English fallback. This matches the current two-language scope and keeps admin forms straightforward.

### ADR 3: Supabase As Single Source Of Truth

- **Decision**: Supabase owns content, auth, RLS, storage, and operational data.
- **Alternatives**: Custom backend, Firebase/Firestore, headless CMS plus separate auth/database.
- **Tradeoffs**: Supabase reduces service count and supports Postgres relational data, RLS, Auth, and Storage. It requires careful RLS and query design.
- **Choice**: Supabase as the platform backend and database.

### ADR 4: Static-UI-First Resequencing

- **Decision**: Keep the existing static UI and backfill i18n, database, API, and admin behind it.
- **Alternatives**: Rebuild from scratch around the backend first.
- **Tradeoffs**: Reuse preserves the existing visual work but requires a careful hardcoded-string and data migration. Rebuild reduces migration complexity but wastes completed UI effort.
- **Choice**: Refactor in place, starting with i18n, then Supabase foundation, then data wiring.

### ADR 5: Animation Scope

- **Decision**: Defer Framer Motion.
- **Alternatives**: Install and use Framer Motion for all reveals/transitions now.
- **Tradeoffs**: The current CSS animation system already supports reveal and theme transitions. Adding Framer Motion now increases bundle and migration surface before it is needed.
- **Choice**: Keep CSS transitions until a specific interaction requires Framer Motion.
