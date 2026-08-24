-- 2026-08-23 — the four service bundles, created as DRAFT.
--
-- The schema already supported bundles (`service_packages` + `package_services`
-- + `package_projects`); the table was simply empty, which is why /pricing was
-- rendering an empty state while sitting in the main nav.
--
-- Every row lands as state='draft' on purpose. `price_label_*` is NOT NULL and
-- the real starting figures have not been supplied yet, so the placeholder must
-- never be publicly reachable. Once the numbers arrive, set the labels and flip
-- state to 'published' (see the commented UPDATE at the bottom). The nav link
-- for /pricing only appears when at least one package is published, so nothing
-- shows to visitors until then.
--
-- Idempotent: re-running replaces the four rows and their links.

begin;

delete from public.service_packages
where name_en in ('Launch', 'Product', 'Full Studio', 'Social');

with new_packages as (
  insert into public.service_packages (
    name_en, name_ar, description_en, description_ar,
    price_label_en, price_label_ar, period_en, period_ar,
    features_en, features_ar, badge_en, badge_ar,
    cta_url, featured, sort_order, state
  )
  values
  (
    'Launch', 'الإطلاق',
    'For a new business that needs to exist properly online: an identity that holds up at every size, and a bilingual site to put it on.',
    'لنشاط جديد يحتاج وجوداً حقيقياً على الإنترنت: هوية تصمد في كل المقاسات، وموقع ثنائي اللغة يعرضها.',
    'From — EGP', 'يبدأ من — ج.م', null, null,
    array[
      'Primary logo, variants, app icon and favicon',
      'Colour palette checked for real contrast',
      'Type scale and pairing',
      'Identity guide (PDF) plus source files',
      'Full-stack site in English and Arabic, with a real right-to-left layout',
      'Responsive from 360px up',
      'Contact form wired straight to your inbox'
    ],
    array[
      'الشعار الأساسي ونسخه وأيقونة التطبيق وأيقونة الموقع',
      'لوحة ألوان مُختبرة على تباين حقيقي',
      'مقاس الخطوط وتوليفها',
      'دليل الهوية (PDF) والملفات المصدرية',
      'موقع متكامل بالعربية والإنجليزية بتخطيط عربي أصيل',
      'متجاوب من عرض 360 بكسل وأعلى',
      'نموذج تواصل موصول مباشرة ببريدك'
    ],
    null, null, '/contact', false, 1, 'draft'
  ),
  (
    'Product', 'المنتج',
    'For a business that already knows who it is and needs the actual product built — on the web and in people''s hands.',
    'لنشاط يعرف هويته بالفعل ويحتاج بناء المنتج نفسه — على الويب وفي أيدي الناس.',
    'From — EGP', 'يبدأ من — ج.م', null, null,
    array[
      'Full-stack website with an admin dashboard you control',
      'Mobile app for iOS and Android from one codebase',
      'Works offline and syncs when the connection returns',
      'English and Arabic throughout, right-to-left included',
      'Your data in your own database, not locked to us',
      'Handover with the source and a written walkthrough'
    ],
    array[
      'موقع متكامل مع لوحة تحكم تديرها بنفسك',
      'تطبيق موبايل لـ iOS وأندرويد من قاعدة كود واحدة',
      'يعمل دون اتصال ويُزامن عند عودة الشبكة',
      'عربي وإنجليزي بالكامل، بتخطيط من اليمين إلى اليسار',
      'بياناتك في قاعدة بياناتك أنت، غير مرتبطة بنا',
      'تسليم بالكود المصدري وشرح مكتوب'
    ],
    null, null, '/contact', false, 2, 'draft'
  ),
  (
    'Full Studio', 'الاستوديو الكامل',
    'One team for the whole brand: the positioning and the identity, the site and the app, and the accounts that keep it alive afterwards.',
    'فريق واحد للعلامة كلها: التموضع والهوية، والموقع والتطبيق، والحسابات التي تُبقيها حية بعد الإطلاق.',
    'From — EGP', 'يبدأ من — ج.م', null, null,
    array[
      'Everything in Launch and Product',
      'Positioning, messaging framework and tone of voice',
      'Tagline and key lines written in English and Arabic',
      'Social templates and a month of content designed',
      'Accounts planned, scheduled and managed',
      'One team and one point of contact across all of it'
    ],
    array[
      'كل ما في باقتَي الإطلاق والمنتج',
      'التموضع وإطار الرسائل ونبرة الصوت',
      'الشعار اللفظي والعبارات الأساسية بالعربية والإنجليزية',
      'قوالب سوشيال ميديا ومحتوى شهر كامل بالتصميم',
      'تخطيط الحسابات وجدولتها وإدارتها',
      'فريق واحد ونقطة تواصل واحدة لكل ذلك'
    ],
    'Most complete', 'الأشمل', '/contact', true, 3, 'draft'
  ),
  (
    'Social', 'سوشيال',
    'For a business that already has its site and just needs the accounts designed and run properly.',
    'لنشاط لديه موقعه بالفعل ويحتاج فقط تصميم حساباته وإدارتها كما ينبغي.',
    'From — EGP', 'يبدأ من — ج.م', 'per month', 'شهرياً',
    array[
      'Content plan built around what you actually sell',
      'Post and story templates in your brand',
      'Designed posts every month, in English and Arabic',
      'Scheduling and publishing handled for you',
      'Comments and messages answered',
      'A monthly read of what worked and what did not'
    ],
    array[
      'خطة محتوى مبنية على ما تبيعه فعلاً',
      'قوالب منشورات وستوري بهوية علامتك',
      'منشورات مصمّمة كل شهر، بالعربية والإنجليزية',
      'الجدولة والنشر نتولاهما عنك',
      'الرد على التعليقات والرسائل',
      'قراءة شهرية لما نجح وما لم ينجح'
    ],
    null, null, '/contact', false, 4, 'draft'
  )
  returning id, name_en
)

-- Which services each bundle combines. These drive the "what's inside" chips on
-- the card and are the same rows the services page reads.
, service_links as (
  insert into public.package_services (package_id, service_id, sort_order)
  select p.id, s.id, l.sort_order
  from new_packages p
  join (values
    ('Launch',      'visual-identity',         1),
    ('Launch',      'websites-full-stack',     2),
    ('Product',     'websites-full-stack',     1),
    ('Product',     'mobile-app',              2),
    ('Full Studio', 'branding',                1),
    ('Full Studio', 'visual-identity',         2),
    ('Full Studio', 'websites-full-stack',     3),
    ('Full Studio', 'mobile-app',              4),
    ('Full Studio', 'social-media-design',     5),
    ('Full Studio', 'social-media-management', 6),
    ('Social',      'social-media-design',     1),
    ('Social',      'social-media-management', 2)
  ) as l(package_name, service_slug, sort_order) on l.package_name = p.name_en
  join public.services s on s.slug = l.service_slug
  returning 1
)

-- Past work that proves each bundle. Only published projects, so a draft
-- project can never leak onto the pricing page.
insert into public.package_projects (package_id, project_id, sort_order)
select p.id, pr.id, l.sort_order
from new_packages p
join (values
  ('Launch',      'global-women-forum', 1),
  ('Launch',      'taco-box',           2),
  ('Product',     'gymbrain',           1),
  ('Product',     'abrag',              2),
  ('Full Studio', 'taco-box',           1),
  ('Full Studio', 'abrag',              2)
) as l(package_name, project_slug, sort_order) on l.package_name = p.name_en
join public.projects pr on pr.slug = l.project_slug and pr.state = 'published';

commit;

-- When the starting figures are decided, set them and publish, e.g.:
--
--   update public.service_packages
--   set price_label_en = 'From 45,000 EGP', price_label_ar = 'يبدأ من 45,000 ج.م',
--       state = 'published'
--   where name_en = 'Launch';
--
-- The `Social` bundle already carries period_en/'per month', so its label should
-- read as a monthly figure rather than a project figure.
