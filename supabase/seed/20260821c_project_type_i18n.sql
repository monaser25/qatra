-- ============================================================================
-- Bilingual project type labels
-- ============================================================================
-- The case-study hero eyebrow and the facts bar both render the project type.
-- Today type_en/type_ar are NULL for every project and `project_kind` holds a
-- single untranslated English string, so the ARABIC pages read "Mobile App" /
-- "Web Platform" / "SaaS" in English.
--
-- The page renders `projectKind ?? type`, and the facts bar has SEPARATE rows
-- for project_kind ("Kind") and type ("Type"). So populating type_* while
-- leaving project_kind set would render the same value twice and still show
-- English in the hero. We therefore populate the bilingual pair AND clear
-- project_kind, which needs no code change:
--   hero eyebrow -> falls through to the localized `type`
--   facts bar    -> the "Kind" row drops out, the "Type" row shows Arabic
-- ============================================================================

update public.projects set
  type_en      = v.c_en,
  type_ar      = v.c_ar,
  project_kind = null
from (values
  ('global-women-forum', 'Web Platform', 'منصة ويب'),
  ('gymbrain',           'Mobile App',   'تطبيق جوال'),
  ('abrag',              'Mobile App',   'تطبيق جوال'),
  ('smart-job-portal',   'Web Platform', 'منصة ويب'),
  ('taco-box',           'Web App',      'تطبيق ويب'),
  ('ready-rank',         'Web Platform', 'منصة ويب'),
  ('flowledger',         'SaaS',         'برمجيات كخدمة'),
  ('elktab-platform',    'Web Platform', 'منصة ويب')
) as v(slug, c_en, c_ar)
where public.projects.slug = v.slug;

select slug, project_kind, type_en, type_ar from public.projects order by sort_order;
