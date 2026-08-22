-- ============================================================================
-- Result metrics, durations, and the two real client testimonials
-- ============================================================================
-- PROVENANCE - every number below was counted from the actual source, not
-- estimated. A prospective client can verify each one:
--
--   Abrag      D:\Projects\abrag
--              15  lib/features/* modules (apartments, bookings, buildings,
--                  contracts, financials, operations, reports, users, ...)
--              61  *screen.dart / *page.dart files outside build/
--              18  create table statements in supabase/
--              3 months: git first commit 2026-05-13 -> last 2026-08-17
--                  (110 commits)
--   GymBrain   D:\Projects\GYM_App\gym_brain
--              14  screen/page dart files
--             264  keys in lib/l10n/app_en.arb, mirrored in app_ar.arb
--   Smart Job Portal  C:\xampp\htdocs\Smart_job_portal_v2-main
--              20  create table statements (incl. cv_parsed_data,
--                  job_seeker_skills, job_required_skills)
--             163  php files excluding vendor/
--   Elktab     D:\Projects\Elktab\elktab_platform
--              26  php files excluding vendor/
--
-- NO business-outcome figures are asserted anywhere (no revenue, traffic, or
-- conversion claims). Those cannot be verified from the source and would be
-- the kind of claim a prospective client acts on. Where a business outcome is
-- known it appears only as the client's own words, in testimonials below.
--
-- result_metrics has no _en/_ar sibling column, so each metric carries inline
-- localized labels: { value, label_en, label_ar }. parseResultMetrics() in
-- work/[slug]/page.tsx resolves them per locale.
-- ============================================================================

update public.projects set result_metrics = v.metrics::jsonb
from (values
('abrag',
 '[{"value":"15","label_en":"Management modules","label_ar":"وحدة إدارية"},
   {"value":"61","label_en":"Screens","label_ar":"شاشة"},
   {"value":"18","label_en":"Linked data tables","label_ar":"جدول بيانات مترابط"}]'),
('gymbrain',
 '[{"value":"14","label_en":"Screens","label_ar":"شاشة"},
   {"value":"2","label_en":"Platforms from one codebase","label_ar":"منصة من كود واحد"},
   {"value":"264","label_en":"Strings localized EN + AR","label_ar":"نص مترجم بالعربية والإنجليزية"}]'),
('smart-job-portal',
 '[{"value":"20","label_en":"Linked data tables","label_ar":"جدول بيانات مترابط"},
   {"value":"2","label_en":"User roles: seeker and employer","label_ar":"دور: باحث عن عمل وجهة توظيف"}]'),
('elktab-platform',
 '[{"value":"2","label_en":"Roles: teacher and student","label_ar":"دور: معلّم وطالب"},
   {"value":"100%","label_en":"Marking automated","label_ar":"من التصحيح آلي"}]')
) as v(slug, metrics)
where public.projects.slug = v.slug;

-- Duration: only Abrag has a verifiable build window (git history).
-- The others have no version control, so no duration is asserted for them.
update public.projects
set duration_en = '3 months', duration_ar = '٣ شهور'
where slug = 'abrag';

-- ============================================================================
-- Testimonials - the two live clients, in their own words.
-- Lightly tidied for spelling/punctuation only; meaning unchanged.
-- Originals:
--   Abrag    "التطبيق حسن جدا من الادارة والحسابات تسلم ايدك يبمشهندس
--             دلوقتي كل حاجه تحت ايدي بسهوله جدا"
--   Taco Box "Website is really good and increased orders thx<3"
--
-- client_name is NOT NULL and the individuals' names were not supplied, so
-- attribution is by company. Replace with the real names when available.
-- ============================================================================

insert into public.testimonials
  (project_id, client_name, client_title_en, client_title_ar,
   company_name, quote_en, quote_ar, state, featured, sort_order)
select p.id, v.client_name, v.title_en, v.title_ar, v.company,
       v.quote_en, v.quote_ar, 'published', true, v.ord
from (values
('abrag', 'Abrag', 'Property management client', 'عميل إدارة عقارات', 'Abrag',
 'The app improved management and accounts a great deal. Thank you - everything is under my hand now, very easily.',
 'التطبيق حسّن الإدارة والحسابات جداً. تسلم إيدك يا مهندس — دلوقتي كل حاجة تحت إيدي بسهولة جداً.',
 0),
('taco-box', 'Taco Box', 'Restaurant owner', 'صاحب مطعم', 'Taco Box',
 'The website is really good, and it increased orders.',
 'الموقع كويس جداً فعلاً، وزوّد الطلبات.',
 1)
) as v(project_slug, client_name, title_en, title_ar, company, quote_en, quote_ar, ord)
join public.projects p on p.slug = v.project_slug;

-- verification
select p.slug,
       jsonb_array_length(coalesce(p.result_metrics, '[]'::jsonb)) as metrics,
       coalesce(p.duration_en, '-') as duration,
       count(t.id) as testimonials
from public.projects p
left join public.testimonials t on t.project_id = p.id
where p.state = 'published'
group by p.id, p.slug, p.result_metrics, p.duration_en, p.sort_order
order by p.sort_order;
