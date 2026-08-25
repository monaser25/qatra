-- 2026-08-25 — Global Women Forum is not a visual-identity project.
--
-- `services.visual-identity` carried an explicit project_services link to
-- global-women-forum, and it was the ONLY project linked there. The services
-- page serves linked projects scarcest-first, so Visual Identity claimed GWF
-- ahead of every other service - and GWF's only image is a laptop screenshot
-- of a website homepage. The result was a service called "Visual Identity"
-- illustrated by a picture of a web page.
--
-- The owner confirmed what GWF actually is: an AI-built UI/UX mockup produced
-- speculatively and shown to the organisation to pitch for their website. That
-- is neither identity work nor a delivered engagement, so the link is wrong on
-- the facts and is removed here.
--
-- Consequence, and it is the honest one: no project carries the `branding`
-- category any more, so Visual Identity and Branding now render via
-- `.without-media` - text at full width, no showcase - exactly like the two
-- social services already do. They stay that way until real identity work is
-- uploaded. An empty frame or a borrowed screenshot would both be worse.
--
-- GWF keeps its websites-full-stack link; only the visual-identity one goes.

delete from public.project_services
where service_id = (select id from public.services where slug = 'visual-identity')
  and project_id = (select id from public.projects where slug = 'global-women-forum');
