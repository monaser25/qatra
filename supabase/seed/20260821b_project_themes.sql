-- ============================================================================
-- Per-project theme palettes ("Dynamic Visual Immersion")
-- ============================================================================
-- The case-study page already reads projects.theme_* and falls back to the old
-- Miso & Morning café palette (#E0902F / #36251a) when they are NULL — which is
-- why every project currently renders brown. This populates them so each case
-- study adopts its own product's colours.
--
-- Each palette is sampled from that project's own cover art / real screenshots:
--   theme_primary    accent (headings, eyebrows, rules)
--   theme_secondary  darker accent, used for text on tinted surfaces — must stay
--                    dark enough for >=4.5:1 on a light wash of theme_primary
--   theme_background hero + results band background (deep, matches the art)
--   theme_text       darkest ink
--
-- ⚠ APPLY ONLY AFTER the themeStyle() fix lands. In the current code
-- `--theme-soft` and `--theme-d` BOTH alias theme_secondary, and .cs-pill uses
-- them as background and text — so setting theme_secondary before the fix makes
-- every pill render its text in its own background colour.
-- ============================================================================

update public.projects set
  theme_primary = v.primary, theme_secondary = v.secondary,
  theme_background = v.background, theme_text = v.text
from (values
  -- slug,                 primary,   secondary, background, text
  ('global-women-forum', '#E4B063', '#9A6F28', '#0D3B3F', '#08282B'),  -- teal + gold, from the live site
  ('gymbrain',           '#35DE57', '#178F34', '#0A120C', '#08150B'),  -- neon green on near-black
  ('abrag',              '#F59A3C', '#A85F13', '#101D33', '#0C1626'),  -- navy + warm orange
  ('smart-job-portal',   '#F5A623', '#A06C0C', '#0B1424', '#0A1220'),  -- navy + bright gold
  ('taco-box',           '#F0781C', '#A34A08', '#13233D', '#101B2F'),  -- navy + hot orange
  ('flowledger',         '#F59B2E', '#A2650F', '#0F1B31', '#0D1728'),  -- navy + amber
  ('elktab-platform',    '#E8912F', '#99590F', '#101F38', '#0E1B31'),  -- navy + warm gold
  ('ready-rank',         '#FF8A2B', '#A85210', '#171233', '#0F0C1E')   -- violet-navy + orange
) as v(slug, primary, secondary, background, text)
where public.projects.slug = v.slug;

select slug, theme_primary, theme_secondary, theme_background
from public.projects order by sort_order;
