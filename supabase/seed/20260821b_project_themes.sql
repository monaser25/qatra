-- ============================================================================
-- Per-project theme palettes ("Dynamic Visual Immersion")
-- ============================================================================
-- theme_primary is the project's TRUE vibrant brand colour. The application
-- derives every readable variant from it at render time:
--   --theme-d        darkened until >=4.5:1 on white and on --theme-soft
--   --theme-on-dark  lightened until >=4.5:1 on theme_background
--   --theme-on-theme best foreground for text on a solid theme_primary fill
-- so theme_secondary stays NULL and no compromise colour is ever stored.
--
-- Note: `primary` is a reserved word in Postgres and `text` is a type name, so
-- the VALUES alias columns are prefixed c_* rather than named directly.
-- ============================================================================

update public.projects set
  theme_primary    = v.c_primary,
  theme_secondary  = null,
  theme_background = v.c_bg,
  theme_text       = v.c_text
from (values
  -- slug,                 primary,   background, ink
  ('global-women-forum', '#E4B063', '#0D3B3F', '#08282B'),  -- teal + gold, from the live site
  ('gymbrain',           '#35DE57', '#0A120C', '#08150B'),  -- neon green on near-black
  ('abrag',              '#F59A3C', '#101D33', '#0C1626'),  -- navy + warm orange
  ('smart-job-portal',   '#F5A623', '#0B1424', '#0A1220'),  -- navy + bright gold
  ('taco-box',           '#FF3D8B', '#2E0119', '#1F0011'),  -- hot pink on deep plum
  ('flowledger',         '#F59B2E', '#0F1B31', '#0D1728'),  -- navy + amber
  ('elktab-platform',    '#E8912F', '#101F38', '#0E1B31'),  -- navy + warm gold
  ('ready-rank',         '#FF8A2B', '#171233', '#0F0C1E')   -- violet-navy + orange
) as v(slug, c_primary, c_bg, c_text)
where public.projects.slug = v.slug;

select slug, theme_primary, theme_secondary, theme_background, theme_text
from public.projects order by sort_order;
