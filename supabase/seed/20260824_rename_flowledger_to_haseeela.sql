-- 2026-08-24 — the freelancer budget tracker is called Haseeela, not FlowLedger.
--
-- "FlowLedger" was a placeholder name; the owner confirmed the real one. Every
-- relation to this project (project_services, package_projects, testimonials,
-- project_collection_items, project_media) is keyed by UUID, not slug, so the
-- rename cannot orphan anything - verified before applying.
--
-- The public URL moves from /work/flowledger to /work/haseeela. The old path
-- has no inbound links yet, so no redirect is added.
--
-- The stored media path still begins `flowledger/`. Storage paths are opaque
-- and resolve fine, so it is left alone rather than forcing a re-upload;
-- media-manifest.json is keyed to `haseeela` so any future upload lands under
-- the new name.

update public.projects
set slug     = 'haseeela',
    title_en = 'Haseeela',
    title_ar = 'حصيلة'
where slug = 'flowledger';
