-- 2026-08-25 — reprice the bundles for the Gulf market at a junior team's rate.
--
-- Owner's decision, made after I flagged the counter-argument: in the Gulf a
-- price at the very bottom of the market can read as a signal of weak quality
-- and lose the client rather than win them, and a low anchor is hard to raise
-- later. The owner chose the deeper cut anyway, on the grounds that the team
-- doing the work is junior rather than senior and the pricing should say so.
-- Recorded here so the reasoning is not lost, not to relitigate it.
--
--   Launch       $500   -> $300
--   Product      $1,500 -> $900
--   Full Studio  $4,000 -> $2,200
--   Social       $300   -> $200 per month
--
-- Arabic labels use Arabic-Indic digits and the same "يبدأ من" prefix already
-- in use, so the two locales stay consistent. Currency stays USD, which is
-- normal for B2B across the Gulf.
--
-- These are editable from /admin now (price_label_en / price_label_ar), so this
-- file is a record of the change, not the only way to make it.

update public.service_packages set price_label_en = 'From $300',   price_label_ar = 'يبدأ من ٣٠٠$'   where name_en = 'Launch';
update public.service_packages set price_label_en = 'From $900',   price_label_ar = 'يبدأ من ٩٠٠$'   where name_en = 'Product';
update public.service_packages set price_label_en = 'From $2,200', price_label_ar = 'يبدأ من ٢٬٢٠٠$' where name_en = 'Full Studio';
update public.service_packages set price_label_en = 'From $200',   price_label_ar = 'يبدأ من ٢٠٠$'   where name_en = 'Social';
