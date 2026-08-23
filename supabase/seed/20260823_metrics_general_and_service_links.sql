-- 2026-08-23 — two content corrections, no schema change.
--
-- 1) Abrag result_metrics: replace exact operating volumes with rounded bands.
--    The client asked that Abrag's numbers stay general rather than specific so
--    that publishing them cannot disclose their real business volume. The exact
--    counts (bookings, financial entries, headcount) are removed; what remains
--    is a lower-bound band plus one build fact taken from Abrag's own schema.
--
--    PROVENANCE
--      "100+" bookings      — rounded DOWN from the live bookings table.
--      "200+" ledger entries — rounded DOWN from the live financial entries table.
--      "18" tables          — count of BASE TABLEs in Abrag's public schema.
--                             This is a fact about the system we built, not about
--                             the client's business, so it carries no leak risk.
--    The user headcount metric is dropped entirely: team size is the most
--    identifying of the three and has no rounding that stays useful.
--
-- 2) Taco Box is a website, not a branding engagement. Its link to the
--    `branding` service is removed so it can no longer surface as the sample
--    project under Visual Identity / Branding. Its `websites-full-stack` link
--    is untouched.

update public.projects
set result_metrics = '[
  {"value": "100+", "label_en": "Bookings managed since launch", "label_ar": "حجز تمت إدارته منذ الإطلاق"},
  {"value": "200+", "label_en": "Financial entries logged",      "label_ar": "حركة مالية مسجّلة"},
  {"value": "18",   "label_en": "Linked data tables",            "label_ar": "جدول بيانات مترابط"}
]'::jsonb
where slug = 'abrag';

delete from public.project_services ps
using public.projects p, public.services s
where ps.project_id = p.id
  and ps.service_id = s.id
  and p.slug = 'taco-box'
  and s.slug = 'branding';

-- 3) site_settings.public_stats held a half-saved counter
--    ({"value":"120","suffix":"2","label_en":null,...}) which overrode the
--    homepage's first stat with an invented "120+ Projects Delivered". Cleared so
--    the page falls back to counts derived from what is actually published.
update public.site_settings
set value = '{"stats": [], "heroMeta": []}'::jsonb
where key = 'public_stats';

-- 4) public_marquee shipped English strings in the Arabic slots, so the Arabic
--    homepage marquee read in English. Translated.
update public.site_settings
set value = '[
  {"en":"Apps","ar":"تطبيقات"},
  {"en":"Web Design","ar":"تصميم مواقع"},
  {"en":"Social Media Management","ar":"إدارة السوشيال ميديا"},
  {"en":"Marketing Strategy","ar":"استراتيجية تسويق"},
  {"en":"Branding","ar":"هوية بصرية"},
  {"en":"UI/UX","ar":"تجربة وواجهة المستخدم"}
]'::jsonb
where key = 'public_marquee';
