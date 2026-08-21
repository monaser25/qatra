-- ============================================================================
-- Portfolio seed — 8 real projects for the Qatra agency site
-- ============================================================================
-- DATA seed, not a schema migration. Idempotent: re-running updates in place.
--
-- All rows land as state='draft' on purpose. A project with no cover image
-- fails the publish-time cover validation, so covers are attached first and
-- each project is flipped to 'published' only after that.
--
-- Applies to hosted project rxdfrzzebbetsnzbdsvi. Review before running.
-- ============================================================================

insert into public.projects (
  slug, title_en, title_ar, subtitle_en, subtitle_ar,
  client_name, industry_en, industry_ar, project_kind, year,
  problem_en, problem_ar, goal_en, goal_ar,
  solution_en, solution_ar, role_en, role_ar,
  result_summary_en, result_summary_ar,
  tags_en, tags_ar, tech_stack,
  live_url, github_url,
  featured, sort_order, state
) values

-- 1 ---------------------------------------------------------------- featured
(
  'global-women-forum',
  'Global Women Forum',
  'المنتدى العالمي للنساء',
  'A bilingual platform connecting the Arab world to global opportunity',
  'منصة ثنائية اللغة تربط العالم العربي بالفرص العالمية',
  'Global Women Forum', 'Events & Non-profit', 'فعاليات ومنظمات غير ربحية',
  'Web Platform', 2025,
  'The forum needed to reach Arabic and English audiences at once, ahead of its flagship Berlin event, with no digital home that could carry both languages credibly.',
  'احتاج المنتدى إلى مخاطبة الجمهورين العربي والإنجليزي في آنٍ واحد قبل فعاليته الكبرى في برلين، دون وجود منصة رقمية قادرة على تقديم اللغتين بمصداقية.',
  'Launch a credible bilingual presence that drives registrations and communicates the programme clearly in both languages.',
  'إطلاق حضور رقمي ثنائي اللغة يعزز التسجيل ويعرض البرنامج بوضوح في كلتا اللغتين.',
  'A Next.js App Router platform with full English/Arabic routing and true RTL layout, a live countdown to the flagship moment, activities and news sections, and a registration flow — all built so Arabic is a first-class language rather than a translation afterthought.',
  'منصة مبنية على Next.js App Router بمسارات كاملة للغتين الإنجليزية والعربية ودعم حقيقي للاتجاه من اليمين إلى اليسار، مع عدّاد تنازلي مباشر للحدث الرئيسي، وأقسام للأنشطة والأخبار، ومسار تسجيل — مصممة لتكون العربية لغة أصيلة لا ترجمة لاحقة.',
  'Design and full-stack development', 'التصميم والتطوير الكامل',
  'Live bilingual platform supporting a forum with over 5,000 global reach, launched ahead of the Berlin 2025 event.',
  'منصة ثنائية اللغة قيد التشغيل تدعم منتدى بانتشار عالمي يتجاوز 5,000 مشارك، أُطلقت قبل فعالية برلين 2025.',
  array['Next.js','Bilingual','RTL','Events'],
  array['نكست.جي إس','ثنائي اللغة','اتجاه RTL','فعاليات'],
  array['Next.js','TypeScript','App Router','i18n','Tailwind CSS'],
  'https://global-women-forum-mvp.vercel.app',
  'https://github.com/monaser25/global-women-forum-mvp',
  true, 10, 'draft'
),

-- 2 ---------------------------------------------------------------- featured
(
  'gymbrain',
  'GymBrain',
  'جيم برين',
  'An offline-first workout tracker that reads your effort and adapts',
  'تطبيق تتبّع تمارين يعمل دون اتصال ويتكيّف مع مجهودك',
  'GymBrain', 'Health & Fitness', 'الصحة واللياقة',
  'Mobile App', 2026,
  'Gym-goers plateau because they guess when to add weight, and most tracking apps are useless the moment the gym Wi-Fi drops.',
  'يصل المتدربون إلى مرحلة ثبات لأنهم يخمّنون توقيت زيادة الأوزان، ومعظم التطبيقات تتوقف عن العمل بمجرد انقطاع الإنترنت في الصالة.',
  'Turn logged effort into a concrete next-session decision, and make the whole app work with no connection at all.',
  'تحويل المجهود المسجَّل إلى قرار واضح للجلسة التالية، مع تشغيل التطبيق بالكامل دون أي اتصال.',
  'A Flutter app with a rule-based engine that reads RPE and set performance to recommend increase, hold or deload on each lift. Fully offline-first with local persistence, plus complete English and Arabic interfaces with RTL support.',
  'تطبيق Flutter بمحرك قائم على القواعد يقرأ مستوى الجهد المبذول وأداء المجموعات ليوصي بزيادة الوزن أو تثبيته أو تخفيفه لكل تمرين. يعمل دون اتصال بالكامل مع تخزين محلي، وواجهتان كاملتان بالإنجليزية والعربية مع دعم الاتجاه من اليمين إلى اليسار.',
  'Product design and Flutter development', 'تصميم المنتج وتطوير Flutter',
  'A installable PWA with routine management, session logging and progress statistics that works entirely without a network.',
  'تطبيق ويب تقدمي قابل للتثبيت يشمل إدارة البرامج التدريبية وتسجيل الجلسات وإحصاءات التقدم، ويعمل بالكامل دون شبكة.',
  array['Flutter','Offline-first','Bilingual','Fitness'],
  array['فلاتر','يعمل دون اتصال','ثنائي اللغة','لياقة'],
  array['Flutter','Dart','PWA','Local storage'],
  'https://gym-brain-pwa.vercel.app',
  'https://github.com/monaser25/GymBrain',
  true, 20, 'draft'
),

-- 3 ---------------------------------------------------------------- featured
(
  'abrag',
  'Abrag',
  'أبراج',
  'Offline-first property management for summer rentals',
  'إدارة عقارات تعمل دون اتصال للإيجارات الصيفية',
  'Abrag', 'Real Estate', 'العقارات',
  'Mobile App', 2026,
  'Summer rental operators run bookings, cash and broker commissions on paper and spreadsheets, in buildings where connectivity is unreliable.',
  'يدير مشغّلو الإيجارات الصيفية الحجوزات والنقد وعمولات الوسطاء عبر الورق وجداول البيانات، في مبانٍ تعاني من ضعف الاتصال.',
  'Replace the paper trail with one system that keeps working offline and produces proper Arabic financial statements.',
  'استبدال السجلات الورقية بنظام واحد يواصل العمل دون اتصال ويصدر كشوفات مالية عربية صحيحة.',
  'A Flutter application covering bookings, checkout, treasury and broker commissions, built offline-first on Drift with two-way Supabase sync so field staff can work with no signal and reconcile later. Generates Arabic PDF statements.',
  'تطبيق Flutter يغطي الحجوزات وتسجيل المغادرة والخزينة وعمولات الوسطاء، مبني ليعمل دون اتصال باستخدام Drift مع مزامنة ثنائية الاتجاه عبر Supabase تتيح للموظفين الميدانيين العمل دون شبكة والمطابقة لاحقاً. ويصدر كشوفات PDF بالعربية.',
  'Architecture and Flutter development', 'الهندسة المعمارية وتطوير Flutter',
  'One system replacing paper bookkeeping across bookings, treasury and commissions, usable with no connection.',
  'نظام واحد يحل محل الدفاتر الورقية في الحجوزات والخزينة والعمولات، وقابل للاستخدام دون اتصال.',
  array['Flutter','Offline-first','Supabase','Arabic PDF'],
  array['فلاتر','يعمل دون اتصال','سوبابيس','PDF عربي'],
  array['Flutter','Dart','Drift','Supabase','SQLite'],
  null,
  'https://github.com/monaser25/abrag',
  true, 30, 'draft'
),

-- 4 ----------------------------------------------------------------
(
  'smart-job-portal',
  'Smart Job Portal',
  'بوابة الوظائف الذكية',
  'CV parsing and skill matching across a three-service architecture',
  'تحليل السير الذاتية ومطابقة المهارات عبر معمارية ثلاثية الخدمات',
  'Smart Job Portal', 'HR Technology', 'تقنيات الموارد البشرية',
  'Web Platform', 2026,
  'Recruiters read hundreds of CVs by hand, and candidates are filtered on keywords rather than on the skills they actually hold.',
  'يقرأ المسؤولون عن التوظيف مئات السير الذاتية يدوياً، ويُصفّى المرشحون بناءً على كلمات مفتاحية بدلاً من مهاراتهم الفعلية.',
  'Read the CV automatically, extract real skills, and rank candidates against a role by genuine fit.',
  'قراءة السيرة الذاتية آلياً واستخراج المهارات الحقيقية وترتيب المرشحين حسب مدى ملاءمتهم الفعلية للوظيفة.',
  'A three-service system: a Laravel API owning jobs, applications and auth; a React and Vite frontend for candidates and recruiters; and a dedicated FastAPI service that parses uploaded CVs and scores skill matches, kept separate so the AI workload never blocks the main request path.',
  'نظام من ثلاث خدمات: واجهة برمجية بـ Laravel تدير الوظائف والطلبات والمصادقة؛ وواجهة أمامية بـ React وVite للمرشحين وجهات التوظيف؛ وخدمة مستقلة بـ FastAPI تحلل السير الذاتية المرفوعة وتقيّم تطابق المهارات، مفصولة كي لا يعيق حِمل الذكاء الاصطناعي مسار الطلبات الأساسي.',
  'Full-stack architecture and development', 'هندسة وتطوير المنظومة الكاملة',
  'Automated CV parsing and skill-based candidate ranking, replacing manual shortlisting.',
  'تحليل آلي للسير الذاتية وترتيب المرشحين على أساس المهارات، بديلاً عن الفرز اليدوي.',
  array['Laravel','React','AI','FastAPI'],
  array['لارافيل','رياكت','ذكاء اصطناعي','فاست إيه بي آي'],
  array['Laravel','React','Vite','FastAPI','Python','MySQL'],
  null,
  'https://github.com/monaser25/Smart-Job-Portal',
  false, 40, 'draft'
),

-- 5 ----------------------------------------------------------------
(
  'taco-box',
  'Taco Box',
  'تاكو بوكس',
  'Bilingual online ordering for a growing restaurant brand',
  'طلب أونلاين ثنائي اللغة لعلامة مطاعم متنامية',
  'Taco Box', 'Food & Beverage', 'أغذية ومشروبات',
  'Web App', 2026,
  'The restaurant took orders over the phone and through direct messages, losing tickets at peak hours and serving Arabic-speaking customers an English-only experience.',
  'كان المطعم يستقبل الطلبات عبر الهاتف والرسائل المباشرة، فيفقد بعضها في ساعات الذروة ويقدّم للعملاء الناطقين بالعربية تجربة بالإنجليزية فقط.',
  'Give the brand its own ordering channel that works equally well in Arabic and English.',
  'منح العلامة قناة طلب خاصة بها تعمل بالكفاءة ذاتها بالعربية والإنجليزية.',
  'A Next.js App Router web app with a Supabase backend and a REST API layer, full English and Arabic i18n routing, a structured menu with product imagery, and an order flow designed to survive the dinner rush on a phone.',
  'تطبيق ويب بـ Next.js App Router مع خلفية Supabase وطبقة واجهات REST، ومسارات تعريب كاملة بالإنجليزية والعربية، وقائمة طعام منظمة بصور المنتجات، ومسار طلب مصمم ليصمد في ذروة العشاء على الهاتف.',
  'Design and full-stack development', 'التصميم والتطوير الكامل',
  'A direct ordering channel replacing phone and DM orders, serving both languages from one codebase.',
  'قناة طلب مباشرة تحل محل الطلبات الهاتفية والرسائل، وتخدم اللغتين من قاعدة شيفرة واحدة.',
  array['Next.js','Supabase','Bilingual','Restaurant'],
  array['نكست.جي إس','سوبابيس','ثنائي اللغة','مطاعم'],
  array['Next.js','TypeScript','Supabase','REST API','i18n'],
  'https://tacobox.ae',
  null,
  false, 50, 'draft'
),

-- 6 ----------------------------------------------------------------
(
  'ready-rank',
  'Ready Rank',
  'ريدي رانك',
  'A marketplace for ranked gaming accounts, built on trust',
  'سوق لحسابات الألعاب المصنّفة، قائم على الثقة',
  'Ready Rank', 'Gaming & Marketplace', 'ألعاب وأسواق إلكترونية',
  'Web Platform', 2026,
  'Ranked account trading happens in chat groups where buyers have no way to judge a seller, and disputes have nowhere to go.',
  'تجري تجارة الحسابات المصنّفة في مجموعات دردشة لا يملك فيها المشتري وسيلة لتقييم البائع، ولا مكان لتسوية النزاعات.',
  'Move the trade onto a real platform with visible reviews and an owner dashboard that can intervene.',
  'نقل هذه التجارة إلى منصة حقيقية بمراجعات ظاهرة ولوحة تحكم للمالك تتيح التدخل.',
  'A Next.js and Tailwind marketplace with listings, a review system that builds seller reputation, and an owner dashboard for oversight. Backed by Supabase with an offline fallback so browsing survives a backend outage.',
  'سوق إلكتروني مبني بـ Next.js وTailwind يضم العروض ونظام مراجعات يبني سمعة البائع ولوحة تحكم للمالك للإشراف. مدعوم بـ Supabase مع بديل يعمل دون اتصال يتيح التصفح رغم انقطاع الخلفية.',
  'Design and full-stack development', 'التصميم والتطوير الكامل',
  'A reviewed marketplace with owner oversight, replacing unmoderated chat-group trading.',
  'سوق بمراجعات وإشراف من المالك، بديلاً عن التداول غير المنظم في مجموعات الدردشة.',
  array['Next.js','Marketplace','Supabase','Reviews'],
  array['نكست.جي إس','سوق إلكتروني','سوبابيس','مراجعات'],
  array['Next.js','TypeScript','Tailwind CSS','Supabase'],
  null,
  'https://github.com/monaser25/Sofyan-Website',
  false, 60, 'draft'
),

-- 7 ----------------------------------------------------------------
(
  'flowledger',
  'FlowLedger',
  'فلو ليدجر',
  'Budget tracking built for how freelancers actually get paid',
  'تتبّع ميزانية مصمم وفق الطريقة التي يتقاضى بها المستقلون أجورهم',
  'FlowLedger', 'FinTech / SaaS', 'تقنية مالية / برمجيات كخدمة',
  'SaaS', 2026,
  'Freelancers have irregular income across several clients, and consumer budgeting apps assume a steady monthly salary.',
  'يحصل المستقلون على دخل غير منتظم من عدة عملاء، بينما تفترض تطبيقات الميزانية الاستهلاكية راتباً شهرياً ثابتاً.',
  'Track income, expenses and clients together so an irregular month is still readable at a glance.',
  'تتبّع الدخل والمصروفات والعملاء معاً بحيث يبقى الشهر غير المنتظم مفهوماً بنظرة واحدة.',
  'A Next.js 14 App Router monorepo with Prisma, modelling income and expenses against the client they belong to, so earnings can be read per client rather than as one undifferentiated total.',
  'مستودع أحادي مبني على Next.js 14 App Router مع Prisma، يربط الدخل والمصروفات بالعميل الذي تنتمي إليه، ما يتيح قراءة الأرباح لكل عميل بدلاً من مجموع واحد غير مفصّل.',
  'Architecture and full-stack development', 'الهندسة والتطوير الكامل',
  'Client-aware budget tracking that makes irregular freelance income legible.',
  'تتبّع ميزانية مرتبط بالعملاء يجعل دخل العمل الحر غير المنتظم واضحاً.',
  array['Next.js','Prisma','SaaS','FinTech'],
  array['نكست.جي إس','بريزما','برمجيات كخدمة','تقنية مالية'],
  array['Next.js','TypeScript','Prisma','Turborepo','PostgreSQL'],
  null,
  'https://github.com/monaser25/Haseeela',
  false, 70, 'draft'
),

-- 8 ----------------------------------------------------------------
(
  'elktab-platform',
  'Elktab Platform',
  'منصة الكتاب',
  'An Arabic-first online examination platform',
  'منصة امتحانات إلكترونية بالعربية أولاً',
  'Elktab', 'Education', 'التعليم',
  'Web Platform', 2025,
  'Paper examinations cost teachers days of manual marking and give students no feedback until long after they have moved on.',
  'تكلّف الامتحانات الورقية المعلمين أياماً من التصحيح اليدوي، ولا تمنح الطلاب أي تغذية راجعة إلا بعد فوات الأوان.',
  'Move examinations online in Arabic, with marking handled by the system rather than by hand.',
  'نقل الامتحانات إلى الإنترنت بالعربية، مع إسناد التصحيح إلى النظام بدلاً من العمل اليدوي.',
  'A PHP and MySQL examination platform with question banks, timed sittings and automatic marking, built Arabic-first and structured to keep front-end assets cleanly separated from PHP logic.',
  'منصة امتحانات بـ PHP وMySQL تضم بنوك أسئلة وجلسات موقوتة وتصحيحاً آلياً، مبنية بالعربية أولاً ومنظمة بحيث تُفصل ملفات الواجهة الأمامية عن منطق PHP بوضوح.',
  'Full-stack development', 'تطوير المنظومة الكاملة',
  'Automatic marking and instant results, removing days of manual correction per exam cycle.',
  'تصحيح آلي ونتائج فورية، توفّر أياماً من التصحيح اليدوي في كل دورة امتحانية.',
  array['PHP','MySQL','Arabic','Education'],
  array['بي إتش بي','ماي إس كيو إل','عربي','تعليم'],
  array['PHP','MySQL','JavaScript'],
  null,
  'https://github.com/monaser25/elktab_platform',
  false, 80, 'draft'
)

on conflict (slug) do update set
  title_en = excluded.title_en, title_ar = excluded.title_ar,
  subtitle_en = excluded.subtitle_en, subtitle_ar = excluded.subtitle_ar,
  client_name = excluded.client_name,
  industry_en = excluded.industry_en, industry_ar = excluded.industry_ar,
  project_kind = excluded.project_kind, year = excluded.year,
  problem_en = excluded.problem_en, problem_ar = excluded.problem_ar,
  goal_en = excluded.goal_en, goal_ar = excluded.goal_ar,
  solution_en = excluded.solution_en, solution_ar = excluded.solution_ar,
  role_en = excluded.role_en, role_ar = excluded.role_ar,
  result_summary_en = excluded.result_summary_en,
  result_summary_ar = excluded.result_summary_ar,
  tags_en = excluded.tags_en, tags_ar = excluded.tags_ar,
  tech_stack = excluded.tech_stack,
  live_url = excluded.live_url, github_url = excluded.github_url,
  featured = excluded.featured, sort_order = excluded.sort_order;
