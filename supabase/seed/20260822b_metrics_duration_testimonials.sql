-- ============================================================================
-- Result metrics, durations, and the two real client testimonials
-- ============================================================================
-- PROVENANCE - every number below was measured or counted from a real source,
-- never estimated. Each one is independently verifiable:
--
--   Abrag      LIVE Supabase project "abrag" (ref lxxmabivvucxkjktkipd),
--              queried 2026-08-22. Aggregate row counts ONLY - no personal
--              resident, contract or payment data was read:
--                174  summer_bookings   (first 2026-07-01, last 2026-08-22)
--                204  expenses
--                 32  user_profiles
--                 27  maintenance_requests
--              Still in daily use: newest audit_log entry is 2026-08-22.
--              Duration 3 months from git: 2026-05-13 -> 2026-08-17 (110 commits)
--
--   Taco Box   Desktop/_Projects/taco-box-online-ordering
--                 95  Lighthouse performance - MEDIAN of 6 runs (3 EN + 3 AR)
--                     from report 2026-07-16T13-04-23-333Z.
--                     Individual scores: 95, 95, 95, 95, 97, 97
--                 18  create table statements
--                172  ts/tsx files outside node_modules
--              Duration 4 weeks from git: 2026-07-13 -> 2026-08-07 (58 commits)
--
--   GymBrain   D:/Projects/GYM_App/gym_brain
--                 14  screen/page dart files
--                264  keys in lib/l10n/app_en.arb, mirrored in app_ar.arb
--
--   Smart Job Portal  xampp/htdocs/FinalProject-main
--                 24  create table statements
--                151  php files outside vendor/
--
--   FlowLedger Desktop/Freelancer Budget Tracker 2 (Haseela)
--                 20  prisma models
--                 10  core domain tables (Client, Invoice, InvoiceLineItem,
--                     Transaction, Budget, Category, Subscription, ...)
--              Duration 2 weeks from git: 2026-05-23 -> 2026-06-07 (58 commits)
--
--   Elktab     D:/Projects/Elktab/elktab_platform  (26 php files, admin +
--              student split: add/edit exams, questions, students; take,
--              submit and review exam)
--
-- NO business-outcome figures are asserted anywhere - no revenue, traffic or
-- conversion claims. Those cannot be verified and are exactly the claims a
-- prospective client would act on. The one known business outcome appears
-- only as the client's own words, in the Taco Box testimonial below.
--
-- NOTE: Abrag's metrics disclose that client's operating volume (bookings,
-- headcount). Confirm the client is happy for these to be public, or swap
-- them for the build-scope numbers kept in git history for this file.
--
-- result_metrics has no _en/_ar sibling column, so each metric carries inline
-- localized labels: { value, label_en, label_ar }. parseResultMetrics() in
-- work/[slug]/page.tsx resolves them per locale.
-- ============================================================================

update public.projects set result_metrics = v.metrics::jsonb
from (values
('abrag',
 '[{"value":"174","label_en":"Bookings managed since July","label_ar":"حجز تمت إدارته منذ يوليو"},
   {"value":"204","label_en":"Financial entries logged","label_ar":"حركة مالية مسجّلة"},
   {"value":"32","label_en":"Users on the system","label_ar":"مستخدم على النظام"}]'),
('taco-box',
 '[{"value":"95","label_en":"Lighthouse performance","label_ar":"أداء Lighthouse"},
   {"value":"18","label_en":"Linked data tables","label_ar":"جدول بيانات مترابط"},
   {"value":"2","label_en":"Languages, RTL included","label_ar":"لغة، بتخطيط عربي أصيل"}]'),
('gymbrain',
 '[{"value":"14","label_en":"Screens","label_ar":"شاشة"},
   {"value":"2","label_en":"Platforms from one codebase","label_ar":"منصة من كود واحد"},
   {"value":"264","label_en":"Strings localized EN + AR","label_ar":"نص مترجم بالعربية والإنجليزية"}]'),
('smart-job-portal',
 '[{"value":"24","label_en":"Linked data tables","label_ar":"جدول بيانات مترابط"},
   {"value":"2","label_en":"Roles: seeker and employer","label_ar":"دور: باحث عن عمل وجهة توظيف"}]'),
('flowledger',
 '[{"value":"20","label_en":"Data models","label_ar":"نموذج بيانات"},
   {"value":"10","label_en":"Core finance modules","label_ar":"وحدة مالية أساسية"}]'),
('elktab-platform',
 '[{"value":"2","label_en":"Roles: teacher and student","label_ar":"دور: معلّم وطالب"},
   {"value":"100%","label_en":"Marking automated","label_ar":"من التصحيح آلي"}]')
) as v(slug, metrics)
where public.projects.slug = v.slug;

-- Duration: only where a git history proves the window. Projects without
-- version control get no duration rather than a guess.
update public.projects set duration_en = v.en, duration_ar = v.ar
from (values
  ('abrag',     '3 months', '٣ شهور'),
  ('taco-box',  '4 weeks',  '٤ أسابيع'),
  ('flowledger','2 weeks',  'أسبوعان')
) as v(slug, en, ar)
where public.projects.slug = v.slug;

-- ============================================================================
-- Testimonials - the two live clients, in their own words.
-- Lightly tidied for spelling/punctuation only; meaning unchanged.
-- Originals as supplied:
--   Abrag    "التطبيق حسن جدا من الادارة والحسابات تسلم ايدك يبمشهندس
--             دلوقتي كل حاجه تحت ايدي بسهوله جدا"
--   Taco Box "Website is really good and increased orders thx<3"
--
-- client_name is NOT NULL and the individuals' names were not supplied, so
-- attribution is by company. Replace with the real names when available.
-- The Taco Box Arabic text is a translation of the English original.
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
