# PROJECT_STATE — Qatra (shared handoff doc)

> **This file is the shared source of truth between the two orchestrators working this repo: Claude Code and OpenCode.**
> Whoever is driving MUST keep this file current (state, PRs, migrations, next steps) so the other can resume cold.
> Last updated: **2026-09-03** · main = **`b2646aa`** (nine PRs merged, deployed) · deploy branch = **`main`** · hosted Supabase migrations last verified = **26** (ledger reconciled 2026-09-03, see #63).

---

## 1. What this project is
**Qatra** — a bilingual (EN / AR, RTL) creative-agency **portfolio site + admin dashboard**.
- **Stack:** Next.js **16** (App Router, Turbopack) · hosted **Supabase** (Postgres + Auth + Storage + RLS) · **next-intl** · deployed on **Vercel**.
- **Git root = `web/`** (the parent folder is NOT a git repo). All commands/paths below are relative to `web/`.
- **GitHub:** `monaser25/qatra` (private, renamed from `sanadproduction` 2026-07-31 — old URLs redirect), authed via `gh` (account `monaser25`).
- **LIVE:** <https://qatra-ten.vercel.app> — Vercel project `qatra` (team `mohamed-nasers-projects`, id `prj_RNhfdtPU3IWtDiRr1goJTpm7kLvg`). Root dir = repo root; 4 env vars set (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`).
  - ✅ **RESOLVED (2026-08-24): production deploys from `main` again.** The two lines were reconciled around PR #18; every production deploy since then carries `githubCommitRef: main`, most recently `64c50cd` (PR #23). `opencode/qatra-rebrand-wip` is historical — do not deploy from it.
  - ⚠️ **Free-tier Supabase auto-pauses after ~7 days idle** → the Vercel build then fails with `getaddrinfo ENOTFOUND …supabase.co` (SSG can't reach the DB). Fix = restore the project in the Supabase dashboard, then redeploy. Upgrading to Pro removes this.
  - **TODO (human, dashboard-only):** Supabase → Authentication → URL Configuration → set Site URL + Redirect URLs to `https://qatra-ten.vercel.app/**`, otherwise password-reset/email links point at `localhost`.

## 2. ⚠️ Hard rules (read before touching code)
- **This is NOT the Next.js you know** (`web/AGENTS.md`). Read `node_modules/next/dist/docs/` before any routing/metadata/cache code. Middleware is **`src/proxy.ts`**, NOT `middleware.ts`.
- **Gates are ONLY:** `npm run build`, `npm run lint` and `npm test` (in `web/`). "Verified" = all three pass. **The repo now has tests** (Vitest, 51 of them, added with the publish wizard); the older line saying "there is no test script" is out of date.
- **NEVER run** `next dev` / `next start` / `npm run dev` / `npm run start` — they hang with `spawn EPERM` in the agent sandbox. No browser/runtime smoke checks; rely on build+lint. (The human CAN run `npm run dev` on their own machine for visual QA.)
- **i18n:** every user-facing string goes in **both** `messages/en.json` AND `messages/ar.json`. `setRequestLocale(locale)` before next-intl server APIs or SSG drops to dynamic. Action `messageKey`s are FULL paths (e.g. `Admin.settings.success`) → render them with a **root** `useTranslations()` translator, NOT a namespaced one (double-prefix bug).
- **Secrets out of git:** `.env.local` + `.env.admin-test.local` are git-ignored and must stay so. Never print/commit the service-role key or the admin test password.

## 3. Workflow (how we work — non-negotiable)
1. **GitHub is the source of truth.** Work on a **feature branch** off latest `main`; every major slice = its own **PR into `main`**.
2. **Do NOT merge a PR until the user explicitly says "merge".** Open the PR, report, wait.
3. **Production deploy only from `main` and only with explicit user approval.** No prod deploy otherwise. (No prod domain bought yet.)
4. **Migrations are approval-gated:** write the migration `.sql` FILE, **show the user the exact SQL, get explicit approval, THEN apply.** Never apply unreviewed. Never reset the DB, never delete data, never touch auth users/profiles without approval.
5. **Orchestrator ↔ worker model (see global `~/.config/opencode/AGENTS.md`):** for a substantial bounded slice, delegate implementation to **agy** or **codex**; pick the model knob by difficulty; **re-run the gates yourself on the host**; review the diff vs the brief; **you commit (the worker never commits)**.
6. **Worker quota caveat:** agy `--task security/critical` (Claude) can hit quota and silently fall back to Gemini Flash → review EXTRA strictly (build-invisible bugs like i18n keys / runtime-only paths slip through).

## 4. Where we are NOW (2026-09-03, after the nine-PR merge)

**`main` = `b2646aa`**, deployed to production the same day (deploy state `success`). `https://qatra-ten.vercel.app` returns 200 on `/en`, `/ar` and the new `/en/packages/launch` — so the site is **publicly reachable now**; the Vercel SSO gate described in older notes is no longer in front of it.

### Nine PRs landed together
`#27` gallery/count docs · `#28` cookie banner dropped, policy corrected · `#29` carousel drives the Next-project card · `#62` package delivery days + revisions actually save · `#30` `/packages/<slug>` detail pages · `#43` glossary + ADR 0001 · `#58` publishability composer · `#59` shared field renderers · `#60` the guided publish flow.

Squash for the five independent ones; **merge commits for the `#43 → #58/#59 → #60` stack**, because `feat/publish-wizard` already contained `#58` and `#59`'s commits and squashing would have duplicated them into artificial conflicts.

**Two traps a repeat of this would hit again:**
1. After `#43` merged, its branch still existed on the remote, so `#58`/`#59`/`#60` kept pointing at it. Merging them then would have landed them **on the glossary branch, not `main`**. They had to be retargeted first.
2. `#60` conflicted in `src/app/[locale]/(site)/layout.tsx`: `#28` deleted `CookieBanner`, and the wizard branch had forked before that so it still imported it — a dangling import nothing rendered. Resolution was deleting the import line.

### The publish wizard is live
Admin authors now open **New project**, optionally paste a brief, type a title, and the draft exists. Five steps (basics, story, images, Arabic, review) with free navigation and autosave; a review step separating **gates** (block publishing) from **warnings** (inform); preview of the real page via draft mode; the same guided path for client stories.

**Invariants worth not breaking:**
- Publishing is impossible from any path except the publish action — the autosave and intake column lists are typed `Exclude<keyof …, "state">`, so `state` is not a column they can write.
- `src/lib/content/publishability.ts` is pure, with no framework or database imports, which is why the same function decides on the server and keeps the step rail live in the browser.
- Autosave holds back an invalid field rather than failing the batch. `held` is benign, `failed` is the alarm — do not collapse them back into one state, and do not loosen `isSafeToLeave` or the Finish-later guard to let a held field through.

### Gates changed
The repo now has **Vitest**: `npm test`, 51 tests. "Verified" is three commands, not two, and `AGENTS.md` on `main` already says so. Older notes in this file that say "there is no test script" are stale.

### ✅ Migration ledger drift — reconciled 2026-09-03 (#63)
The hosted ledger and `supabase/migrations/` had disagreed in **five** places: three migrations applied by hand and never recorded (`service_packages`, `qatra_dynamic_content`, `project_collections`), and two recorded under their application time rather than their filename version (`package_delivery_terms`, `service_package_slugs`). A `supabase db push` would have tried to re-run all five, and their `add constraint` statements are not idempotent, so it would have failed mid-push.

**Reconciled with user approval**, ledger-only — two `update`s and three `insert`s inside one transaction, touching `supabase_migrations.schema_migrations` and nothing else. No schema change, no data change. The three inserts were verified truthful first: all five tables those migrations create exist, each with its full set of policies and indexes. **Ledger and files now name the same 26 versions, diffed exactly.**

⚠️ **The pattern that caused it will recur.** Applying through the dashboard or MCP stamps the ledger with the time of application, not the filename version. Every hand-applied migration needs its ledger row corrected straight after, or the drift comes back.

### Still open
`#32` collection cover bypasses image validation — **in progress**, and it needs **no migration**: `project_collections` already has `cover_url`/`cover_alt_en`/`cover_alt_ar`, and the bucket's storage policies carry no path predicate · `#34` slug changes 404 old links (needs 4 decisions + a migration) · `#33` AI-assisted Arabic translation (needs a decision on manual round-trip vs server-side call).

The four `prototype/*` branches are primary sources for design decisions and **must never be merged**.

### Older state (2026-08-25)
- **`main` = `4225c75`** (PR #25 squash-merge, 2026-08-25), deployed to production the same day. Earlier line: `9d12e71` (PR #24), `64c50cd` (PR #23), PRs #16 + #17 merged 2026-07-31, PR #17 merge was `078c419`.
- ⚠️ **The branch `docs/state-after-pr24` is superseded** — it carries one commit bumping this header to `9d12e71`, which is already two merges stale. Delete it rather than opening a PR for it.
- ⚠️ **The whole site sits behind Vercel SSO** (`ssoProtection: all_except_custom_domains`, no custom domain bought yet), so `qatra-monaser.vercel.app` 302s to a Vercel login for anyone not signed in. Nothing is publicly reachable yet, and `curl` cannot be used to verify a deploy — check the prerendered HTML under `.next/server/app/**` instead.
- **Deploy branch = `main`.** Feature branch → PR → merge to `main` → Vercel deploys production. `opencode/qatra-rebrand-wip` is historical and is no longer served (reconciled around PR #18).
- ✅ **Correction (verified 2026-07-31):** the three migrations below (`service_packages`, `qatra_dynamic_content`, `project_collections`) **ARE applied** to the hosted DB — `service_packages` and `project_collections` both exist and respond over REST. Earlier notes in this file said "not applied"; that is outdated. Do **not** re-apply them.
- **Hosted Supabase** (`rxdfrzzebbetsnzbdsvi`): the ledger holds **23 entries** (`20260628120001` … `20260831143514_service_package_slugs`), verified 2026-09-03. ⚠️ That is **not** the same set as `supabase/migrations/`, which holds 26 files — see the drift table in §4 and issue #63. The hosted **schema** is complete and correct; only the record of it is wrong, so nothing needs applying.
- **Buckets:** `project-media` (PUBLIC), `inquiry-files` (PRIVATE).
- **Public-read allowlist functions:** `get_public_site_settings()` → only `public_contact`; `get_public_marketing_settings()` → `public_hero`, `public_marquee`, `public_stats`, plus `public_about` after the pending Qatra migration.
- **Content:** 6 published **services** seeded; **8 real projects** seeded 2026-08-21, **7 published** (`test-project` is gone — the table was empty before this seed); **blog_posts / testimonials = empty**.
  - Projects: `global-women-forum`, `gymbrain`, `abrag` (all three featured), `smart-job-portal`, `taco-box`, `flowledger`, `elktab-platform` — all published with full EN/AR copy. **`ready-rank` is still `draft`: it has no cover art**, and the publish gate rejects a project without one.
  - Seed lives at `supabase/seed/20260821_portfolio_projects.sql` (idempotent, `on conflict (slug) do update`).
  - **Publish gate** (`projectHasPublishableCover`, `src/lib/content/actions.ts`): needs a `project_media` row with `is_cover`, `type='image'`, **exactly 1600×1200**, and non-null `alt_en`. There is also a DB check constraint `projects_published_requires_timestamp` — setting `state='published'` **must** also set `published_at`.
  - **Covers:** GWF and GymBrain use real screenshots composited into device frames (laptop frame = website, phone fan = mobile app, so the card itself signals the platform). The other five use generated brand key art. Source screenshots, composite HTML and rendered PNGs are in `../shots/`; generated art and the prompt sheet are in `../thumbnails-drop/`. Upload tooling: `../upload-media.mjs` + `../media-manifest.json`.
  - ⚠️ **`upload-media.mjs` calls `clearMedia(projectId)` before re-inserting**, so it is idempotent ONLY against the manifest: any media row added by another route (the admin UI, a one-off script) is **deleted** the next time it runs. If you add media outside the manifest, add it to the manifest too, or the next run silently reverts you.
  - **Abrag gallery (2026-08-25):** 9 real in-app screens — a 1600×700 back-office strip (expenses, maintenance, booking ledger, handover inspections) plus eight 1200×1200 single screens (dashboard, bookings, calendar, apartments, reports, treasury, customers, technicians). Eight squares, not seven: the gallery lays standard items out two per row and an odd count strands the last one full-width on its own. They replace the previous strip, which showed only the onboarding carousel and the login form, i.e. everything except the product. **The data in them is invented**: Abrag production is a live letting business, so the app was pointed at a throwaway local Supabase seeded with fabricated residents, bookings and money, and its real `.env` was restored afterwards. Captions and `alt` text therefore describe what each screen *does* and quote none of the figures visible in them — do not turn any number in those screenshots into a published metric.
  - **GymBrain gallery (2026-08-30):** cover + three screens, all showing a *populated* app. The previous cover and strip both advertised an empty one ("No workouts yet", "No stats yet"). Nothing in the GymBrain source tree was touched — it has 86 uncommitted files and is not ours to edit — so 18 weeks of invented training history was generated as a backup JSON and imported through the app's own Settings → Restore Backup. Two dials that look like strings are not: `activity_level` must be the numeric TDEE multiplier (1.55, not "moderate", or the profile renders NaN kcal) and `user_gender` must be capitalised ("Male", not "male", or it falls back to Female). `restoreBackup()` clears the settings box, so `is_first_time: false` has to be carried in the backup or the app drops back into onboarding.
  - **Taco Box gallery (2026-08-31):** cover + 7. The three previous items were the same marketing hero at three widths, so the entry showed the look and none of the product. Now: the responsive strip (kept), the box customizer in EN and AR, checkout, customer order tracking, the manager dashboard, and review moderation. `orders` was empty, so twelve invented orders were seeded into the **local** Supabase (`.env.local` already points at `127.0.0.1:54331` — no production risk). Three schema rules shape any future seed: `order_financial_totals_match_items` is deferred to COMMIT but `orders_reject_financial_mutation` blocks fixing totals by UPDATE, so line items must be built first and the order totals summed from them; `enforce_order_item_customization_rules` demands a selection for every required group, so only `beef-taco-box-standard`, `chicken-mango-tacos` and `trio-dip` are safe without one; and `order_items_reject_snapshot_delete` blocks row deletes, so cleanup needs TRUNCATE. **Not included, and why:** the Kitchen order board, because `addressFor` (`ManagerOrdersBoard.tsx` ~line 507) prints the raw emirate enum (`dubai`, `abu_dhabi`) and hardcodes the Arabic comma even in English. Add it once that is fixed.
  - **Haseeela gallery (2026-08-31):** cover + 6 — the ledger, invoices, the ledger again in Arabic RTL, reports/export, subscriptions, and a single invoice. It previously had a cover and **zero** gallery. Its `apps/web/.env.local` points `DATABASE_URL` at a **live** Supabase pooler, so nothing was written there: the repo's own `docker-compose.yml` Postgres was brought up, `prisma migrate deploy` run against it, and the dev server started with `DATABASE_URL`/`DIRECT_URL` overridden in the process env (Next does not overwrite variables already in `process.env`, so `.env.local` was never edited). Auth is the dev bypass — `NEXT_PUBLIC_AUTH_MODE=dev` plus any email on `/login`, user id `dev-<sanitised-email>`. `Transaction.categoryId` looks like a foreign key in `schema.prisma` but the UI only understands six literals (CLIENT, PROJECT, TOOLS, OPERATIONS, TAXES, OTHER); seeding real `Category` row ids makes the UI print raw UUIDs. **Not included, and why:** Overview and Analytics, whose charts clip their own Y-axis labels so "34,000 AED" paints as "4,000 AED"; and Clients, where `normalizeManualTransaction` (`financialSync.ts:207`) sets `clientId: undefined`, so manually logged client income shows as "0 AED total paid".
- ⚠️ **KNOWN BUG — case-study headings are café template copy.** `work/[slug]/page.tsx` renders `t("challenge.title")`, `t("objective.title")` and `t("solution.title")` (lines ~450/473/504) as the `<h2>` over DB-driven body text. Those keys still hold the original **Miso & Morning** demo copy — so *every* case study is headed "A beloved café that looked like everyone else". Bodies are correct and come from the DB; only the headings are static. Needs either neutral headings (the eyebrow already says "The challenge") or new per-project heading columns.

### Shipped so far (by PR)
| PR | Slice |
|----|-------|
| #1 | Auth: proxy session-refresh, (site)/(admin) groups, localized login, RLS /admin shell |
| #2 | Admin content CRUD (projects/services/blog/testimonials + project_services), capability-gated |
| #3 | Public data wiring (anon client + unstable_cache, published-only, SSG/ISR) |
| #4 | Project media / Storage uploads (public bucket, user-session uploads, no service-role in client) |
| #5 | Inquiries: contact form → real inquiries (service-role server action) + admin view + **attachments** (private bucket, signed URLs) |
| #6 | Admin contact settings (`public_contact` allowlist fn) + project-form polish + 6 real services |
| #7 | SEO essentials: sitemap.xml, robots.txt, JSON-LD, OG/Twitter, `SITE_URL` env/fallback |
| #8 | Inquiries CSV export (admin/sales, RLS client, BOM/RFC-4180, excludes ip_hash) |
| #9 | Product alignment: admin overview dashboard, admin-entry (nav/footer/`/login`), pricing → custom-quote, layout polish |
| #10 | Editable home hero + services marquee (`get_public_marketing_settings` allowlist, admin form, SSG fallback) |
| #11 | Project content model links and tech stack (`projects` links/app URLs/tech stack/kind, admin/public wiring, migration `20260628120020`) |
| #12 | Contact pipeline hardening (Turnstile, Upstash rate limiting, Resend notifications, salted `ip_hash`, AV/retention/privacy docs) |
| #13 | Phase 6 launch blockers: real home CTA inquiry form and sitemap cleanup |
| #15 | In-context project editing on `/work/[slug]` plus an admin “View site” exit |
| #16 | Inline **media** editing on `/work/[slug]`: cover change/remove/add + gallery delete/set-cover/add, cropped to design aspect ratios; `uploadProjectCover` (atomic cover swap + rollback) |
| #17 | Home page: featured grid → real DB projects (mockups removed) + admin “＋ Add project” slot; marquee and all stats numbers backend-driven and inline-editable (migration `20260705120000` → `public_stats`) |
| #23 | Real product screenshots, uniform 4:3 project grid, honest published numbers, no dead links |
| #24 | Marketplace pricing tiers + comparison matrix; `delivery_days`/`revisions` wired into the admin; mobile homepage 9509→8738px (pricing carousel, CTA form → button below 900px); `--maxw` 1320→1560px above 1700px; Home link in nav **and** drawer |
| #25 | `.price-badge-slot` on every card (the badged tier sat ~47px low); Gulf repricing; **admin cache bug** — every public read was an untagged `unstable_cache`, and `revalidatePath` does not evict those, so publishing took up to 20 minutes to show. Entity→tag map + `revalidateTag` beside every `revalidatePath` |

### Landed directly on the deploy branch (no PR — deploy-branch work)
- **Media port (`6dc81f7`):** PR #16's inline media editing re-applied onto the Qatra branch, adapted to Qatra conventions — uses this branch's `isWideMedia()` (not the old `i % 3 === 2`) and the `4/3` + `1600×1200` cover preset from `media-rules.ts`. Also extracted `browserMediaDimensions` out of `ProjectMediaManager` into shared `src/lib/content/media-browser.ts` (no behaviour change).
- **Admin row actions (`e0c40ae`):** archiving was a one-way door — there was no restore action anywhere, and deleting required Edit → type `DELETE`. Added `restoreContentEntity` (returns an archived record to **draft**, never straight to published) and rebuilt `ContentRowActions` as a client component: Edit · Archive/Restore (swaps on row state) · Delete (admin-only, two-step inline confirm). Pending states, ≥44px touch targets on coarse pointers, visible focus rings, danger styling, de-emphasised (not hidden) archived rows, empty state with a New CTA. Applies to **all six** content types via `ContentTable`.

### Current unmerged work

- **`fix/mobile-uiux` (branched off `opencode/qatra-rebrand-wip`, committed, NOT pushed).** Mobile UI/UX defect pass, audited live at 375×812 and 360×640 (codex `feature` lane; both gates re-run on host and pass). Touches only `src/app/sanad.css` + `src/components/SiteNav.tsx`. Two critical fixes: **language switching was impossible on any phone or tablet** (`.lang` was `display:none` below 1024px with no drawer fallback — on a bilingual site), and **an open drawer became an inescapable trap** (`.drawer` is `fixed;inset:0` and was never hidden above the mobile breakpoint, so rotating past 1024px hid the burger while the drawer still covered a scroll-locked page). Also: iOS zoom on contact fields (controls were 15.36px, under Safari's 16px threshold), drawer content clipped by `justify-content:center`, 44px footer touch targets, hover-guards for 61 `:hover` rules, safe-area insets, cookie-banner stacking, and mobile-menu ARIA.
  - Root cause worth knowing: **all responsive CSS lives in ~49 lines** at the bottom of `sanad.css` — desktop-first `max-width` overrides inherited from the ported static site, fighting Tailwind's mobile-first breakpoints. Anything mobile likely belongs there.
  - Verified clean and **must stay that way**: `sanad.css` uses **logical properties throughout** (zero physical-direction properties), which is why RTL works. Never introduce `margin-left`/`padding-right`/`left`/`right`/`text-align:left|right`.
  - When guarding `:hover` behind `@media (hover:hover)`, `.active` and the admin `:focus-within`/`.is-open` fallbacks must stay **outside** the guard — otherwise the current-page indicator and the inline-edit pencil break on touch.
- `feat/home-featured-projects` makes the featured-work grid, marquee and home statistics data-backed/inline-editable.
- The current working tree adds service-package CRUD, published package rendering on `/[locale]` and `/[locale]/pricing`, exact project-media dimension presets, publish-time cover validation, and project storage cleanup on deletion.
- `supabase/migrations/20260716120000_service_packages.sql` creates `service_packages` with RLS. ✅ **Applied** (verified 2026-07-31).
- `supabase/migrations/20260717120000_qatra_dynamic_content.sql` makes content writes admin-only, exposes only `public_about` through the existing allowlist RPC, and creates bundle-to-project/service relations with RLS. ✅ **Applied**.
- `supabase/migrations/20260717130000_project_collections.sql` creates editorial client stories and ordered project links with public-published/admin-write RLS. ✅ **Applied**.
- Current working tree rebrands the site to Qatra, uses a code-native Q/drop logo, makes services/blog/pricing database-driven, adds editable About content/team data, bundle relations, support for hosted Stripe/PayPal HTTPS checkout links, functional blog filters, and removes public mock case-study routes.
- Public content is visible by default even when reveal JavaScript is delayed; count-up values are rendered server-side and inline counter writes now reject malformed numbers/suffixes.
- Admin-only in-context tools now cover contact details, service copy/JSON steps, testimonials, blog creation/management and pricing-package management. The team section is hidden by default and can be shown from About edit mode.
- Home service cards and service-page related-work links open the portfolio with a validated category filter (for example `?service=mobile`). Testimonials logos and summary metrics now come from published testimonial rows rather than fixtures.
- The admin shell is now a sidebar-oriented daily workspace with create shortcuts, inquiry KPIs and published/draft content counts. A missing `service_packages` relation is reported as a pending migration instead of crashing the content overview.
- New-project forms include a copyable AI interview prompt and a validated JSON importer that fills supported fields while keeping publishing manual. Client stories are managed separately from commercial pricing packages and appear as integrated, multi-project case studies on the home page and `/[locale]/stories/[slug]`.
- The legacy Vercel favicon is replaced with the Qatra Q/drop mark, and error-page secondary actions have explicit dark-background contrast.
- Verification on 2026-07-17: both `npm run lint` and `npm run build` pass; the final production build prerenders 75 pages.

## 5. What's next (roadmap)
**Immediate open work:**
- **`ready-rank` is still `draft` with zero media**, which is exactly why the publish gate rejects it — it is now the only project without real screens. Media counts as of 2026-08-31: abrag 10, taco-box 8, haseeela 7, gymbrain 4, global-women-forum 3, elktab-platform 2, smart-job-portal 2, ready-rank 0. `elktab-platform` and `smart-job-portal` are next thinnest (cover + one strip each).
- **`global-women-forum` is presented as delivered client work** (`client_name` set, `type_en = "Web Platform"`, `role_en = "Design and full-stack development"`) but is an AI-built speculative mockup shown to a prospect. The owner has parked this; it stays a standing honesty item, not a closed one.
- **Testimonial attributions are company names, not people**, and GWF carries no metrics.
- **Case-study headings are still café template copy** (see the KNOWN BUG above) — every case study is headed "A beloved café that looked like everyone else".
- Populate client stories and blog posts, which are still empty tables.

**Then Phase 5B integrations (key-gated — need creds in `web/.env.local` / Vercel env):**
- **Analytics + cookie consent** (GA4 + MS Clarity + Vercel Analytics behind the existing cookie banner) — needs GA4/Clarity IDs.
- **Production env setup** for Phase 5A: `IP_HASH_PEPPER`, Resend API/from/recipient, Turnstile site/secret keys, Upstash REST URL/token.

**Cross-cutting / pre-launch:**
- **Populate real content** (projects/blog/testimonials via `/admin/content`) — they're empty; needed for meaningful QA/launch.
- **Phase 6 QA** then **Phase 7 deploy** (Vercel GitHub integration; set `NEXT_PUBLIC_SITE_URL` to the prod domain in the Vercel build — it's baked into sitemap/canonical at build time; add the domain to Supabase Auth redirect URLs).

## 6. Key conventions / architecture (so you don't re-derive)
- **Supabase clients:** `@/lib/supabase/server` = cookie RLS user-session (server) · `@/lib/supabase/public` = cookie-free anon (SSG-safe reads) · `@/lib/supabase/admin` `createAdminClient()` = service-role, **server-only, never imported into a client component** · `@/lib/supabase/client` = browser anon (client components).
- **Capabilities** (`@/lib/auth/capabilities`): `isAdmin` and `canManageContent` (admin only) · `canManageInquiries` (admin|sales) · `canManageUsers` (admin). Gate admin pages + re-check inside server actions (defense-in-depth).
- **SSG/ISR:** public reads use `unstable_cache(fn, [key], { revalidate: 600 })` + anon client; dynamic routes use `generateStaticParams` + `dynamicParams = true`. Verify SSG via the build route table (● = SSG, ƒ = dynamic) or `.next/prerender-manifest.json`.
- **SEO:** `SITE_URL` = `process.env.NEXT_PUBLIC_SITE_URL ?? "https://qatra.agency"` in `src/i18n/metadata.ts`; `buildAlternates(locale, path)` gives canonical + hreflang. Sitemap/robots are `app/sitemap.ts` / `app/robots.ts` (the proxy matcher excludes dotted paths so they serve correctly).
- **Settings pattern:** public read = cached anon RPC to an allowlist SECURITY DEFINER fn (fallback to defaults); admin write = `updateXSettings` server action, **admin-gated**, RLS user-session upsert into `site_settings` (key/value jsonb), `revalidatePath` per locale. No service-role for settings.

## 7. Hosted Supabase specifics
- **Project ref:** `rxdfrzzebbetsnzbdsvi` · **org:** `yyjhzagkqhmtqlsjbdol` · region eu-central-1.
- **MCP access caveat:** OpenCode's `supabase` remote MCP access to org `yyjhzagkqhmtqlsjbdol` was verified on **2026-07-01** with `list_projects`, and it successfully applied migration `20260628120020` after user approval. Still run `list_projects` before future applies; if the project is not visible, do NOT guess — propose the migration `.sql` + ask the user to have it applied (by Claude, whose MCP is authed, or via the Supabase dashboard).
- **`apply_migration` auto-assigns a timestamp version** → after applying, correct the ledger to match the repo filename: `update supabase_migrations.schema_migrations set version='2026062812XXXX', name='...' where version='<auto>'`.
- **`profiles_enforce_immutables` trigger** blocks role/is_active changes unless `is_admin()` (null via MCP) → to toggle roles via MCP, disable the trigger transiently+atomically inside a DO block, then re-enable. Don't otherwise touch it.
- **Admin profile exists:** `noorsanadahmed@gmail.com` (role admin, active). Don't re-provision; reset password via the auth admin API if needed. Test password lives ONLY in git-ignored `web/.env.admin-test.local`.

## 8. Known follow-ups / tech debt
- Payments currently accept admin-configured HTTPS Stripe/PayPal hosted-checkout links. Direct PaymentIntent/order creation, secret-key handling and webhook fulfillment are not implemented and still require provider credentials plus an explicit integration decision.
- `test-project` is a leftover QA row — decide keep/remove before launch.
- Inquiry attachment AV scan: `scan_status` stays `pending` (not wired); Phase 5A documents the approved interim posture and follow-up workflow, but no scanner exists yet.
- Phase 5A follow-ups after merge: client autoresponder (optional), retention enforcement job/UI, and production secret setup in Vercel/Supabase environment.
- Inquiries read not widened to editor/viewer.
- SEO: no branded `/public/og-default.png` yet.
- 9 orphaned objects (2026-06-18) in the `project-media` bucket.

## 9. The round-trip protocol (KEEP THIS WORKING)
- **Whoever is driving updates this file** after each slice: bump "Last updated", `main` hash, migration count, the shipped-PR table, and the "What's next" section. Note any new follow-ups.
- **Handing back to Claude:** leave this file current + ensure `git status` is clean (work committed/PR'd). Claude resumes by reading this file + `git log --oneline` + its own memory.
- **Handing to OpenCode:** the human pastes the handoff prompt (which tells OpenCode to read this file + the global `AGENTS.md` cycle).
- **One source of truth:** if this file and reality disagree, reality (git + hosted DB) wins — then fix this file.
