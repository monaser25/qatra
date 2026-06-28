# Database

## Data Model Decision

Translatable fields use **parallel language columns**:

```text
title_en
title_ar
description_en
description_ar
```

English is required for publishable public content. Arabic is optional and falls back to English when missing. This is the simplest stable pattern for a two-language product, keeps admin forms predictable, and avoids JSON path query complexity for common public queries.

## Enums

```text
user_role = admin | editor | sales | viewer
publish_state = draft | published | hidden | archived
inquiry_status = new | replied | qualified | in-progress | rejected | converted
media_type = image | video | document
service_category = web | mobile | branding | graphic | uiux | social | strategy | ecommerce | landing_page | redesign | other
```

## Text ER Overview

```text
auth.users 1--1 profiles
services 1--many services (parent_id for sub-services)
projects many--many services through project_services
projects 1--many project_media
projects 1--many testimonials
blog_posts many--1 profiles (author)
inquiries 1--many inquiry_files
inquiries 1--many inquiry_notes
profiles 1--many inquiry_notes
profiles 1--many audit_log
site_settings singleton/config rows
```

## Tables

### profiles

Extends Supabase Auth users with dashboard role metadata.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, references `auth.users(id)` |
| `email` | `text` | Unique, required |
| `full_name` | `text` | Required |
| `role` | `user_role` | Required |
| `avatar_url` | `text` | Optional |
| `is_active` | `boolean` | Default `true` |
| `created_at` | `timestamptz` | Required |
| `updated_at` | `timestamptz` | Required |

Indexes:

- Unique index on `email`.
- Index on `role`.
- Index on `is_active`.

RLS intent:

- Admin: full read/write.
- Editor, sales, viewer: read active profiles needed for attribution.
- User: read own profile.
- No non-admin role can change its own role.

### services

Stores core services and sub-services.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `parent_id` | `uuid` | Nullable self-reference for sub-services |
| `slug` | `text` | Unique |
| `category` | `service_category` | Required |
| `title_en` | `text` | Required |
| `title_ar` | `text` | Optional |
| `summary_en` | `text` | Required |
| `summary_ar` | `text` | Optional |
| `body_en` | `text` | Optional |
| `body_ar` | `text` | Optional |
| `steps_en` | `jsonb` | Optional ordered step labels/descriptions |
| `steps_ar` | `jsonb` | Optional ordered step labels/descriptions |
| `icon_key` | `text` | Controlled UI icon key |
| `sort_order` | `integer` | Default `0` |
| `is_featured` | `boolean` | Homepage visibility |
| `state` | `publish_state` | Required |
| `seo_title_en` | `text` | Optional |
| `seo_title_ar` | `text` | Optional |
| `seo_description_en` | `text` | Optional |
| `seo_description_ar` | `text` | Optional |
| `created_at` | `timestamptz` | Required |
| `updated_at` | `timestamptz` | Required |

Indexes:

- Unique index on `slug`.
- Index on `state, sort_order`.
- Index on `parent_id, sort_order`.
- Index on `category, state`.

RLS intent:

- Public: read rows where `state = 'published'`.
- Admin/editor: full content management.
- Sales/viewer: read only.

### projects

Stores case studies and Dynamic Visual Immersion theme values.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `slug` | `text` | Unique |
| `title_en` | `text` | Required |
| `title_ar` | `text` | Optional |
| `subtitle_en` | `text` | Optional |
| `subtitle_ar` | `text` | Optional |
| `client_name` | `text` | Optional |
| `industry_en` | `text` | Optional |
| `industry_ar` | `text` | Optional |
| `type_en` | `text` | Optional |
| `type_ar` | `text` | Optional |
| `duration_en` | `text` | Optional |
| `duration_ar` | `text` | Optional |
| `year` | `integer` | Optional |
| `problem_en` | `text` | Optional |
| `problem_ar` | `text` | Optional |
| `goal_en` | `text` | Optional |
| `goal_ar` | `text` | Optional |
| `solution_en` | `text` | Optional |
| `solution_ar` | `text` | Optional |
| `role_en` | `text` | Optional |
| `role_ar` | `text` | Optional |
| `result_summary_en` | `text` | Optional |
| `result_summary_ar` | `text` | Optional |
| `result_metrics` | `jsonb` | Ordered metrics with labels/values |
| `tags_en` | `text[]` | Optional |
| `tags_ar` | `text[]` | Optional |
| `cover_media_id` | `uuid` | Nullable reference to `project_media` |
| `featured` | `boolean` | Homepage/portfolio highlight |
| `sort_order` | `integer` | Default `0` |
| `state` | `publish_state` | Required |
| `theme_primary` | `text` | Hex color |
| `theme_secondary` | `text` | Hex color |
| `theme_background` | `text` | Hex color |
| `theme_text` | `text` | Hex color |
| `theme_button` | `text` | Hex color |
| `theme_button_text` | `text` | Hex color |
| `theme_nav_mode` | `text` | `default`, `solid`, or `transparent` |
| `seo_title_en` | `text` | Optional |
| `seo_title_ar` | `text` | Optional |
| `seo_description_en` | `text` | Optional |
| `seo_description_ar` | `text` | Optional |
| `og_image_url` | `text` | Optional |
| `published_at` | `timestamptz` | Required only when published |
| `created_at` | `timestamptz` | Required |
| `updated_at` | `timestamptz` | Required |

Indexes:

- Unique index on `slug`.
- Index on `state, featured, sort_order`.
- Index on `state, published_at`.
- Index on `year`.

Constraints:

- Theme color fields must be valid hex colors when present.
- Published rows require `title_en`, `slug`, and enough content for the public case-study template.
- Theme foreground/background and button/button-text pairs must pass WCAG AA before publish. If this is not expressed as a DB constraint, enforce it in server validation before changing `state` to `published`.

RLS intent:

- Public: read rows where `state = 'published'`.
- Admin/editor: full project management.
- Sales/viewer: read only.

### project_services

Join table between projects and services.

| Column | Type | Notes |
| --- | --- | --- |
| `project_id` | `uuid` | FK to `projects` |
| `service_id` | `uuid` | FK to `services` |
| `sort_order` | `integer` | Default `0` |

Indexes:

- PK or unique index on `project_id, service_id`.
- Index on `service_id, project_id`.

RLS intent:

- Public: read links where both project and service are published.
- Admin/editor: full management.
- Sales/viewer: read only.

### project_media

Stores project images/videos and media metadata.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `project_id` | `uuid` | FK to `projects` |
| `type` | `media_type` | Required |
| `storage_path` | `text` | Supabase Storage path |
| `thumbnail_path` | `text` | Optional transformed thumbnail |
| `alt_en` | `text` | Required for publishable images |
| `alt_ar` | `text` | Optional |
| `caption_en` | `text` | Optional |
| `caption_ar` | `text` | Optional |
| `width` | `integer` | Optional |
| `height` | `integer` | Optional |
| `duration_seconds` | `integer` | For video |
| `mime_type` | `text` | Required |
| `size_bytes` | `bigint` | Required |
| `sort_order` | `integer` | Default `0` |
| `is_cover` | `boolean` | Default `false` |
| `created_at` | `timestamptz` | Required |

Indexes:

- Index on `project_id, sort_order`.
- Partial unique index on `project_id` where `is_cover = true`.
- Index on `type`.

RLS intent:

- Public: read media for published projects.
- Admin/editor: full media management.
- Sales/viewer: read only.

### testimonials

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `project_id` | `uuid` | Nullable FK to `projects` |
| `client_name` | `text` | Required |
| `client_title_en` | `text` | Optional |
| `client_title_ar` | `text` | Optional |
| `company_name` | `text` | Optional |
| `quote_en` | `text` | Required |
| `quote_ar` | `text` | Optional |
| `rating` | `integer` | 1-5 |
| `avatar_url` | `text` | Optional |
| `logo_url` | `text` | Optional |
| `state` | `publish_state` | Required |
| `featured` | `boolean` | Default `false` |
| `sort_order` | `integer` | Default `0` |
| `created_at` | `timestamptz` | Required |
| `updated_at` | `timestamptz` | Required |

Indexes:

- Index on `state, featured, sort_order`.
- Index on `project_id, state`.

RLS intent:

- Public: read published testimonials.
- Admin/editor: full management.
- Sales/viewer: read only.

### blog_posts

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `slug` | `text` | Unique |
| `author_id` | `uuid` | FK to `profiles` |
| `title_en` | `text` | Required |
| `title_ar` | `text` | Optional |
| `excerpt_en` | `text` | Required |
| `excerpt_ar` | `text` | Optional |
| `body_en` | `text` | Required |
| `body_ar` | `text` | Optional |
| `category_en` | `text` | Optional |
| `category_ar` | `text` | Optional |
| `cover_url` | `text` | Optional |
| `cover_alt_en` | `text` | Optional |
| `cover_alt_ar` | `text` | Optional |
| `read_time_minutes` | `integer` | Optional |
| `state` | `publish_state` | Required |
| `featured` | `boolean` | Default `false` |
| `seo_title_en` | `text` | Optional |
| `seo_title_ar` | `text` | Optional |
| `seo_description_en` | `text` | Optional |
| `seo_description_ar` | `text` | Optional |
| `published_at` | `timestamptz` | Required when published |
| `created_at` | `timestamptz` | Required |
| `updated_at` | `timestamptz` | Required |

Indexes:

- Unique index on `slug`.
- Index on `state, published_at`.
- Index on `state, featured, published_at`.
- Index on `category_en, state`.

RLS intent:

- Public: read published posts.
- Admin/editor: full management.
- Sales/viewer: read only.

### inquiries

Stores visitor project requests and lead attribution.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `status` | `inquiry_status` | Default `new` |
| `name` | `text` | Required |
| `email` | `text` | Required |
| `phone` | `text` | Optional |
| `company` | `text` | Optional |
| `service_id` | `uuid` | Nullable FK to `services` |
| `service_label` | `text` | Captured label fallback |
| `budget_range` | `text` | Optional |
| `timeline` | `text` | Optional |
| `message` | `text` | Required |
| `reference_links` | `text[]` | Optional |
| `utm_source` | `text` | Optional |
| `utm_medium` | `text` | Optional |
| `utm_campaign` | `text` | Optional |
| `utm_term` | `text` | Optional |
| `utm_content` | `text` | Optional |
| `referrer` | `text` | Optional |
| `lead_source` | `text` | Optional derived source |
| `ip_hash` | `text` | Hashed IP for abuse controls |
| `user_agent` | `text` | Optional |
| `priority` | `integer` | Derived priority score |
| `assigned_to` | `uuid` | Nullable FK to `profiles` |
| `created_at` | `timestamptz` | Required |
| `updated_at` | `timestamptz` | Required |

Indexes:

- Index on `status, created_at`.
- Index on `assigned_to, status, created_at`.
- Index on `service_id, created_at`.
- Index on `email`.
- Index on `lead_source, created_at`.

RLS intent:

- Public: insert only through validated server path or Edge Function, not direct broad client writes.
- Admin: full read/write.
- Sales: read/update inquiries and create notes; no delete.
- Editor/viewer: read only if explicitly allowed by dashboard needs.

### inquiry_files

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `inquiry_id` | `uuid` | FK to `inquiries` |
| `storage_path` | `text` | Required |
| `original_filename` | `text` | Required |
| `mime_type` | `text` | Required |
| `size_bytes` | `bigint` | Required |
| `scan_status` | `text` | `pending`, `clean`, `blocked`, `failed` |
| `created_at` | `timestamptz` | Required |

Indexes:

- Index on `inquiry_id`.
- Index on `scan_status, created_at`.

RLS intent:

- Admin/sales: read files for inquiries.
- Public: no list/read.
- Uploads must go through signed/validated flow.

### inquiry_notes

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `inquiry_id` | `uuid` | FK to `inquiries` |
| `author_id` | `uuid` | FK to `profiles` |
| `body` | `text` | Required |
| `created_at` | `timestamptz` | Required |

Indexes:

- Index on `inquiry_id, created_at`.
- Index on `author_id, created_at`.

RLS intent:

- Admin/sales: create and read.
- Viewer: read only.
- Editor: read only if granted inquiry visibility.

### site_settings

Stores singleton-like site configuration.

| Column | Type | Notes |
| --- | --- | --- |
| `key` | `text` | PK |
| `value` | `jsonb` | Structured setting payload |
| `description` | `text` | Optional |
| `updated_by` | `uuid` | FK to `profiles` |
| `updated_at` | `timestamptz` | Required |

Expected keys:

- `seo_defaults`
- `agency_profile`
- `contact_channels`
- `social_links`
- `dynamic_theme_defaults`
- `developer_credit`
- `cookie_consent`
- `analytics`

RLS intent:

- Public: read only explicitly safe public settings through a restricted view or allowlist function.
- Admin: full.
- Editor: update public content settings if allowed.
- Sales/viewer: read only.

### audit_log

Immutable log of sensitive dashboard operations.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `actor_id` | `uuid` | FK to `profiles` |
| `action` | `text` | Required |
| `entity_table` | `text` | Required |
| `entity_id` | `uuid` | Optional |
| `before` | `jsonb` | Optional redacted snapshot |
| `after` | `jsonb` | Optional redacted snapshot |
| `metadata` | `jsonb` | Optional |
| `created_at` | `timestamptz` | Required |

Indexes:

- Index on `actor_id, created_at`.
- Index on `entity_table, entity_id`.
- Index on `created_at`.

RLS intent:

- Admin: read all.
- Viewer: read only if explicitly allowed.
- Editor/sales: no broad access; only own activity if needed.
- No client role can update/delete audit rows.

## RLS Role Matrix

| Table | Public | Viewer | Sales | Editor | Admin |
| --- | --- | --- | --- | --- | --- |
| `profiles` | none | read active | read active | read active | full |
| `services` | read published | read | read | full | full |
| `projects` | read published | read | read | full | full |
| `project_services` | read published links | read | read | full | full |
| `project_media` | read media for published projects | read | read | full | full |
| `testimonials` | read published | read | read | full | full |
| `blog_posts` | read published | read | read | full | full |
| `inquiries` | server insert only | read | read/update | read | full |
| `inquiry_files` | none | read allowed | read allowed | no default | full |
| `inquiry_notes` | none | read | full notes | read | full |
| `site_settings` | safe read only | read | read | limited update | full |
| `audit_log` | none | limited read | none/own | none/own | read/insert |

## Views And RPCs

Use database views/RPCs for aggregations and dashboard summaries:

- `public_projects(locale)` or server-side helper resolving localized fields.
- `public_blog_posts(locale)`.
- `admin_inquiry_summary` for status counts and conversion metrics.
- `admin_project_performance` once analytics data is available.
- `admin_export_inquiries(start_date, end_date, status, service_id)`.

Do not fetch raw rows to the client just to compute counts, sums, averages, or grouped reports.
