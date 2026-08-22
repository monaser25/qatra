-- ============================================================================
-- Services page: real depth + project links
-- ============================================================================
-- Two separate problems, both data-only. The template already supports all of
-- this and renders nothing when the fields are empty:
--
-- 1. Every service had body_en/ar empty and steps_en/ar empty, so /services
--    rendered six one-line cards. services/page.tsx reads steps_* as a JSONB
--    object {audience|whoItsFor, included|deliverables, steps|process}.
-- 2. project_services was completely empty (0 rows), which silently broke
--    three things: the service->project image on /services (findRelatedProject
--    returned null), the service pills on every case study, and the
--    shared-service-category signal used to pick related projects.
--
-- Also un-archives "mobile-app": two published projects (GymBrain, Abrag) are
-- mobile apps, so hiding the service contradicted the portfolio.
-- ============================================================================

-- 1. Mobile app is a service we actually deliver -----------------------------
update public.services set state = 'published' where slug = 'mobile-app';

-- 2. Body copy ---------------------------------------------------------------
update public.services set body_en = v.en, body_ar = v.ar
from (values
('websites-full-stack',
 'We build the whole thing - the interface your customers see and the system behind it. Every site ships responsive, fast on a phone connection, and structured so search engines and screen readers can both read it. Bilingual English and Arabic with true right-to-left layout is standard, not an add-on.',
 'نبني المنظومة كاملة - الواجهة التي يراها عملاؤك والنظام الذي يقف خلفها. كل موقع يخرج متجاوباً وسريعاً على شبكة الهاتف، ومبنياً ليقرأه محرك البحث وقارئ الشاشة معاً. ودعم اللغتين العربية والإنجليزية بتخطيط أصيل من اليمين إلى اليسار جزء أساسي وليس إضافة.'),
('mobile-app',
 'Native-feeling apps for iOS and Android from one Flutter codebase, so you pay for one build instead of two. We design for the offline case first - the app keeps working when the connection drops and syncs when it returns - because that is where most apps quietly fail their users.',
 'تطبيقات بإحساس أصيل على iOS وأندرويد من قاعدة كود واحدة بـFlutter، فتدفع مقابل بناء واحد بدل اثنين. نصمّم لحالة انقطاع الاتصال أولاً - يظل التطبيق يعمل عند انقطاع الشبكة ويزامن عند عودتها - لأن هذه هي النقطة التي تفشل عندها أغلب التطبيقات بصمت.'),
('social-media-design',
 'Post and story templates built as a system, not as one-off graphics. You get editable files and clear rules for type, colour and spacing, so your team can publish for months without the brand drifting or coming back to us for every post.',
 'قوالب منشورات وقصص مبنية كنظام لا كتصميمات منفردة. تحصل على ملفات قابلة للتعديل وقواعد واضحة للخط واللون والمسافات، ليتمكن فريقك من النشر لشهور دون أن تنحرف الهوية أو يعود إلينا في كل منشور.'),
('social-media-management',
 'We run the account end to end: a monthly content plan, the posts themselves, scheduling, and replying to the people who show up in your inbox. You get a short monthly report on what actually moved - reach, saves, and messages that turned into customers.',
 'ندير الحساب من الألف إلى الياء: خطة محتوى شهرية، والمنشورات نفسها، والجدولة، والرد على من يصل إلى صندوق رسائلك. وتحصل على تقرير شهري مختصر عمّا تحرّك فعلاً - الوصول والحفظ والرسائل التي تحوّلت إلى عملاء.'),
('visual-identity',
 'The visual core of the brand: a logo that survives being shrunk to an app icon, a colour palette checked for real contrast, and a type system with defined sizes. Delivered as production files plus a guide your future designers can follow without guessing.',
 'الجوهر البصري للعلامة: شعار يصمد عند تصغيره إلى أيقونة تطبيق، ولوحة ألوان مُختبرة على تباين حقيقي، ونظام خطوط بمقاسات محدّدة. يُسلَّم كملفات جاهزة للإنتاج مع دليل يتبعه مصمّموك القادمون دون تخمين.'),
('branding',
 'The layer above the logo: who you are for, what you say, and why anyone should pick you over the alternative. We work through positioning and messaging with you, then write the lines your site, ads and profiles all repeat - so the brand sounds like one voice.',
 'الطبقة التي فوق الشعار: لمن أنت، وماذا تقول، ولماذا يختارك أحد دون غيرك. نعمل معك على التموضع والرسائل، ثم نكتب العبارات التي يكرّرها موقعك وإعلاناتك وحساباتك - لتبدو العلامة بصوت واحد.')
) as v(slug, en, ar)
where public.services.slug = v.slug;

-- 3. Audience / deliverables / process ---------------------------------------
update public.services set steps_en = v.en::jsonb, steps_ar = v.ar::jsonb
from (values
('websites-full-stack',
 '{"audience":["Businesses whose current site loses visitors on a phone","Brands that need English and Arabic to feel equally native","Teams that want to edit their own content without a developer"],"included":["Responsive design from 360px to desktop","Full-stack build, hosting and deployment","Bilingual EN/AR with true RTL","Admin panel so you edit your own content","Speed, SEO and accessibility pass before launch"],"steps":["Discovery and scope","Wireframes and design","Build and integrate","Test on real devices","Launch and hand over"]}',
 '{"audience":["الشركات التي يفقد موقعها الحالي الزوار على الهاتف","العلامات التي تحتاج أن تبدو العربية والإنجليزية أصيلتين معاً","الفرق التي تريد تعديل محتواها دون مطوّر"],"included":["تصميم متجاوب من 360 بكسل حتى سطح المكتب","بناء متكامل مع الاستضافة والنشر","دعم عربي وإنجليزي بتخطيط أصيل من اليمين إلى اليسار","لوحة تحكم لتعديل المحتوى بنفسك","مراجعة السرعة ومحركات البحث وإتاحة الوصول قبل الإطلاق"],"steps":["الاستكشاف وتحديد النطاق","المخططات والتصميم","البناء والربط","الاختبار على أجهزة حقيقية","الإطلاق والتسليم"]}'),
('mobile-app',
 '{"audience":["Products that must keep working without a connection","Founders who need iOS and Android on one budget","Services with a daily-use habit at their core"],"included":["One Flutter codebase for iOS and Android","Offline-first data with sync on reconnect","Bilingual EN/AR interface","Store listing assets and submission","Post-launch fixes window"],"steps":["Map the core user journey","Prototype the main screens","Build and wire the data layer","Test offline and on real devices","Submit to the stores"]}',
 '{"audience":["المنتجات التي يجب أن تعمل دون اتصال","المؤسسون الذين يحتاجون iOS وأندرويد بميزانية واحدة","الخدمات التي يقوم جوهرها على استخدام يومي"],"included":["قاعدة كود واحدة بـFlutter لـiOS وأندرويد","بيانات تعمل دون اتصال مع مزامنة عند عودة الشبكة","واجهة عربية وإنجليزية","أصول متجر التطبيقات ورفع الطلب","فترة إصلاحات بعد الإطلاق"],"steps":["رسم رحلة المستخدم الأساسية","نموذج أولي للشاشات الرئيسية","البناء وربط طبقة البيانات","الاختبار دون اتصال وعلى أجهزة حقيقية","الرفع إلى المتاجر"]}'),
('social-media-design',
 '{"audience":["Brands posting daily without a consistent look","Teams that need templates they can edit themselves","Accounts moving from one-off graphics to a system"],"included":["Post and story template set","Editable source files","Type, colour and spacing rules","Arabic and English versions","A short guide for your team"],"steps":["Audit the current feed","Set the visual direction","Build the template system","Hand over with a walkthrough"]}',
 '{"audience":["العلامات التي تنشر يومياً دون مظهر متسق","الفرق التي تحتاج قوالب تعدّلها بنفسها","الحسابات المنتقلة من تصميمات منفردة إلى نظام"],"included":["مجموعة قوالب للمنشورات والقصص","ملفات مصدرية قابلة للتعديل","قواعد الخط واللون والمسافات","نسخ عربية وإنجليزية","دليل مختصر لفريقك"],"steps":["مراجعة الحساب الحالي","تحديد الاتجاه البصري","بناء نظام القوالب","التسليم مع شرح عملي"]}'),
('social-media-management',
 '{"audience":["Businesses with no time to post consistently","Brands whose inbox goes unanswered","Accounts that grew but stopped converting"],"included":["Monthly content plan","Post design and copy in EN/AR","Scheduling and publishing","Comment and DM replies","Monthly performance report"],"steps":["Set goals and tone","Plan the month","Produce and schedule","Engage daily","Report and adjust"]}',
 '{"audience":["الشركات التي لا تملك وقتاً للنشر بانتظام","العلامات التي يبقى صندوق رسائلها دون رد","الحسابات التي نمت لكنها توقفت عن التحويل"],"included":["خطة محتوى شهرية","تصميم المنشورات وكتابتها بالعربية والإنجليزية","الجدولة والنشر","الرد على التعليقات والرسائل","تقرير أداء شهري"],"steps":["تحديد الأهداف والنبرة","تخطيط الشهر","الإنتاج والجدولة","التفاعل اليومي","التقرير والتعديل"]}'),
('visual-identity',
 '{"audience":["New brands starting from nothing","Businesses whose logo breaks at small sizes","Companies with no rules, so every file looks different"],"included":["Primary logo plus variants","App icon and favicon","Colour palette with contrast checked","Type scale and pairing","Identity guide (PDF) and source files"],"steps":["Research and references","Concept directions","Refine the chosen route","Build the system","Deliver files and guide"]}',
 '{"audience":["العلامات الجديدة التي تبدأ من الصفر","الشركات التي ينكسر شعارها في المقاسات الصغيرة","الشركات بلا قواعد فيبدو كل ملف مختلفاً"],"included":["الشعار الأساسي مع نسخه","أيقونة التطبيق وأيقونة الموقع","لوحة ألوان مُختبرة على التباين","مقاس الخطوط وتوليفها","دليل الهوية (PDF) والملفات المصدرية"],"steps":["البحث والمراجع","اتجاهات مبدئية","تطوير الاتجاه المختار","بناء النظام","تسليم الملفات والدليل"]}'),
('branding',
 '{"audience":["Businesses that look fine but sound like everyone else","Brands entering a crowded market","Companies whose team describes them differently each time"],"included":["Positioning statement","Audience and competitor read","Messaging framework and tone of voice","Tagline and key lines in EN/AR","Rollout notes for site and social"],"steps":["Interviews and market read","Define the position","Write the messaging","Pressure-test the lines","Hand over and apply"]}',
 '{"audience":["الشركات التي تبدو جيدة لكنها تتحدث كالجميع","العلامات الداخلة إلى سوق مزدحم","الشركات التي يصفها فريقها بشكل مختلف في كل مرة"],"included":["بيان التموضع","قراءة الجمهور والمنافسين","إطار الرسائل ونبرة الصوت","الشعار اللفظي والعبارات الأساسية بالعربية والإنجليزية","ملاحظات التطبيق على الموقع والسوشيال"],"steps":["مقابلات وقراءة السوق","تحديد التموضع","كتابة الرسائل","اختبار العبارات","التسليم والتطبيق"]}')
) as v(slug, en, ar)
where public.services.slug = v.slug;

-- 4. Link projects to services (table was empty) ------------------------------
insert into public.project_services (project_id, service_id, sort_order)
select p.id, s.id, v.ord
from (values
  ('global-women-forum', 'websites-full-stack', 0),
  ('global-women-forum', 'visual-identity',     1),
  ('gymbrain',           'mobile-app',          0),
  ('abrag',              'mobile-app',          0),
  ('smart-job-portal',   'websites-full-stack', 0),
  ('taco-box',           'websites-full-stack', 0),
  ('taco-box',           'branding',            1),
  ('flowledger',         'websites-full-stack', 0),
  ('elktab-platform',    'websites-full-stack', 0),
  ('ready-rank',         'websites-full-stack', 0)
) as v(project_slug, service_slug, ord)
join public.projects p on p.slug = v.project_slug
join public.services s on s.slug = v.service_slug
on conflict (project_id, service_id) do nothing;

-- verification
select s.slug, s.state,
       (s.body_en is not null and s.body_en <> '') as has_body,
       jsonb_array_length(coalesce(s.steps_en -> 'steps', '[]'::jsonb)) as steps,
       count(ps.project_id) as linked_projects
from public.services s
left join public.project_services ps on ps.service_id = s.id
group by s.id, s.slug, s.state, s.body_en, s.steps_en
order by s.sort_order;
