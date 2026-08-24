import { buildAlternates } from "@/i18n/metadata";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Editable, EditableGroup, type EditableField } from "@/components/admin-edit/Editable";
import { safeCounter } from "@/lib/public/counters";
import { getPublishedProjects } from "@/lib/public/queries";
import { getPublicMarketing } from "@/lib/public/settings";
import { updateAboutInline } from "@/lib/settings/actions";
import "./about.css";

const teamMemberKeys = ["founder", "lead", "designer", "manager"] as const;

type TeamMember = Readonly<{
  name: string;
  role: string;
  avatarUrl: string;
  linkedInUrl: string;
}>;



export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.about" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/about"),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tAdmin, tEn, tAr, marketing, publishedProjects] = await Promise.all([
    getTranslations("About"),
    getTranslations("Admin.inlineEdit"),
    getTranslations({ locale: "en", namespace: "About" }),
    getTranslations({ locale: "ar", namespace: "About" }),
    getPublicMarketing(),
    getPublishedProjects(),
  ]);
  const about = marketing.about;
  const localizedAboutText = (key: string, fallback: string) =>
    about[`${key}_${locale}`] || fallback;
  const translatedRichText = (message: unknown) => String(message).replace(/<[^>]+>/g, "");

  async function saveAboutDetails(values: Record<string, string>) {
    "use server";
    return updateAboutInline(values);
  }

  const heroEyebrow = localizedAboutText("hero_eyebrow", t("hero.eyebrow"));
  const heroTitle = about[`hero_title_${locale}`];
  const heroDescription = localizedAboutText("hero_description", t("hero.description"));
  const storyEyebrow = localizedAboutText("story_eyebrow", t("story.eyebrow"));
  const storyTitle = localizedAboutText("story_title", t("story.title"));
  const storyP1 = about[`story_p1_${locale}`];
  const storyP2 = localizedAboutText("story_p2", t("story.p2"));
  const teamTitle = about[`team_title_${locale}`];
  const teamVisible = about.team_visible === "true";
  // Every counter here is derived from what is actually published, never invented.
  // The previous fallbacks claimed 120+ projects, 60+ brands, 8+ years and 98%
  // retention for a studio with seven published projects - numbers a prospective
  // client can check and disprove in one click on /portfolio.
  const industriesShipped = new Set(
    publishedProjects
      .map((project) => project.industry_en?.trim().toLocaleLowerCase())
      .filter((industry): industry is string => Boolean(industry)),
  ).size;
  // Team size, countries served and an average client rating are facts only the
  // studio can supply; there is no row for them yet. Render each one only when it
  // has been configured rather than falling back to an invented figure.
  const storyStats = [
    { field: "team_size", value: about.team_size, label: t("story.stats.team") },
    { field: "countries", value: about.countries, label: t("story.stats.countries") },
    { field: "rating", value: about.rating, label: t("story.stats.rating") },
  ].filter((stat): stat is { field: string; value: string; label: string } => Boolean(stat.value?.trim()));

  const aboutCounters = [
    {
      ...safeCounter(about.projects, "", String(publishedProjects.length), ""),
      label: t("stats.projects"),
      field: "projects",
    },
    {
      ...safeCounter(about.industries, "", String(industriesShipped), ""),
      label: t("stats.industries"),
      field: "industries",
    },
    {
      // Bilingual EN/AR with a real RTL layout ships in every build, not as an add-on.
      ...safeCounter(about.languages, "", "2", ""),
      label: t("stats.languages"),
      field: "languages",
    },
  ] as const;
  const teamMembers = teamMemberKeys.map((memberKey, index) => {
    const fieldPrefix = `member_${index + 1}`;
    return {
      fieldPrefix,
      name: about[`${fieldPrefix}_name`] || t(`team.members.${memberKey}.name`),
      role: about[`${fieldPrefix}_role_${locale}`] || t(`team.members.${memberKey}.role`),
      avatarUrl: about[`${fieldPrefix}_avatar_url`] || "",
      linkedInUrl: about[`${fieldPrefix}_linkedin_url`] || "",
      translationKey: memberKey,
    };
  });
  const teamFields: EditableField[] = [
    { name: "team_visible", label: tAdmin("about.teamVisible"), value: teamVisible ? "true" : "false", type: "checkbox" },
    { name: "team_eyebrow_en", label: tAdmin("about.eyebrowEn"), value: about.team_eyebrow_en || tEn("team.eyebrow"), dir: "ltr" },
    { name: "team_eyebrow_ar", label: tAdmin("about.eyebrowAr"), value: about.team_eyebrow_ar || tAr("team.eyebrow"), dir: "rtl" },
    { name: "team_title_en", label: tAdmin("about.titleEn"), value: about.team_title_en || translatedRichText(tEn.raw("team.title")), dir: "ltr" },
    { name: "team_title_ar", label: tAdmin("about.titleAr"), value: about.team_title_ar || translatedRichText(tAr.raw("team.title")), dir: "rtl" },
    ...teamMembers.flatMap((member, index): EditableField[] => [
      { name: `${member.fieldPrefix}_name`, label: tAdmin("about.memberName", { number: index + 1 }), value: member.name },
      { name: `${member.fieldPrefix}_role_en`, label: tAdmin("about.memberRoleEn", { number: index + 1 }), value: about[`${member.fieldPrefix}_role_en`] || tEn(`team.members.${member.translationKey}.role`), dir: "ltr" },
      { name: `${member.fieldPrefix}_role_ar`, label: tAdmin("about.memberRoleAr", { number: index + 1 }), value: about[`${member.fieldPrefix}_role_ar`] || tAr(`team.members.${member.translationKey}.role`), dir: "rtl" },
      { name: `${member.fieldPrefix}_avatar_url`, label: tAdmin("about.memberAvatar", { number: index + 1 }), value: member.avatarUrl, dir: "ltr" },
      { name: `${member.fieldPrefix}_linkedin_url`, label: tAdmin("about.memberLinkedIn", { number: index + 1 }), value: member.linkedInUrl, dir: "ltr" },
    ]),
  ];

  return (
    <main>
      <Editable
        capability="settings"
        label={tAdmin("about.hero")}
        fields={[
          { name: "hero_eyebrow_en", label: tAdmin("about.eyebrowEn"), value: about.hero_eyebrow_en || tEn("hero.eyebrow"), dir: "ltr" },
          { name: "hero_eyebrow_ar", label: tAdmin("about.eyebrowAr"), value: about.hero_eyebrow_ar || tAr("hero.eyebrow"), dir: "rtl" },
          { name: "hero_title_en", label: tAdmin("about.titleEn"), value: about.hero_title_en || translatedRichText(tEn.raw("hero.title")), dir: "ltr" },
          { name: "hero_title_ar", label: tAdmin("about.titleAr"), value: about.hero_title_ar || translatedRichText(tAr.raw("hero.title")), dir: "rtl" },
          { name: "hero_description_en", label: tAdmin("about.descriptionEn"), value: about.hero_description_en || tEn("hero.description"), dir: "ltr", multiline: true },
          { name: "hero_description_ar", label: tAdmin("about.descriptionAr"), value: about.hero_description_ar || tAr("hero.description"), dir: "rtl", multiline: true },
        ]}
        onSave={saveAboutDetails}
        render={<header className="page-hero" data-screen-label="About Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.current")}</span>
          </div>
          <span className="eyebrow">{heroEyebrow}</span>
          <h1>{heroTitle || t.rich("hero.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h1>
          <p>{heroDescription}</p>
        </div>
      </header>}
      />

      {/* story */}
      <section className="pad bg-white">
        <div className="wrap about-grid">
          <Editable
            capability="settings"
            label={tAdmin("about.story")}
            fields={[
              { name: "story_eyebrow_en", label: tAdmin("about.eyebrowEn"), value: about.story_eyebrow_en || tEn("story.eyebrow"), dir: "ltr" },
              { name: "story_eyebrow_ar", label: tAdmin("about.eyebrowAr"), value: about.story_eyebrow_ar || tAr("story.eyebrow"), dir: "rtl" },
              { name: "story_title_en", label: tAdmin("about.titleEn"), value: about.story_title_en || tEn("story.title"), dir: "ltr" },
              { name: "story_title_ar", label: tAdmin("about.titleAr"), value: about.story_title_ar || tAr("story.title"), dir: "rtl" },
              { name: "story_p1_en", label: tAdmin("about.paragraphEn"), value: about.story_p1_en || translatedRichText(tEn.raw("story.p1")), dir: "ltr", multiline: true },
              { name: "story_p1_ar", label: tAdmin("about.paragraphAr"), value: about.story_p1_ar || translatedRichText(tAr.raw("story.p1")), dir: "rtl", multiline: true },
              { name: "story_p2_en", label: tAdmin("about.paragraphEn"), value: about.story_p2_en || tEn("story.p2"), dir: "ltr", multiline: true },
              { name: "story_p2_ar", label: tAdmin("about.paragraphAr"), value: about.story_p2_ar || tAr("story.p2"), dir: "rtl", multiline: true },
              { name: "team_size", label: tAdmin("about.teamSize"), value: about.team_size || "12", dir: "ltr" },
              { name: "countries", label: tAdmin("about.countries"), value: about.countries || "14", dir: "ltr" },
              { name: "rating", label: tAdmin("about.rating"), value: about.rating || "4.9", dir: "ltr" },
              { name: "studio_image_url", label: tAdmin("about.studioImage"), value: about.studio_image_url || "", dir: "ltr" },
            ]}
            onSave={saveAboutDetails}
            render={<div className="about-copy reveal">
            <span className="eyebrow">{storyEyebrow}</span>
            <h2>{storyTitle}</h2>
            <p>{storyP1 || t.rich("story.p1", { accent: (chunks) => <em>{chunks}</em> })}</p>
            <p>{storyP2}</p>
            {storyStats.length ? (
              <div className="about-stats">
                {storyStats.map((stat) => (
                  <div className="as" key={stat.field}><b>{stat.value}</b><span>{stat.label}</span></div>
                ))}
              </div>
            ) : null}
          </div>}
          />
          <div className="reveal d2">
            {about.studio_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element -- About imagery is configured by the admin.
              <img className="about-studio-image" alt={storyTitle} src={about.studio_image_url} />
            ) : <div className="ph" style={{ aspectRatio: "4/5", borderRadius: "var(--r-lg)" }}>
              <div className="ph-label">
                <b>Studio / Team Photo</b>portrait orientation<br />drop 900 × 1125px
              </div>
            </div>}
          </div>
        </div>
      </section>

      {/* vision / philosophy / differentiators */}
      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("philosophy.eyebrow")}</span>
            <h2>{t.rich("philosophy.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h2>
          </div>
          <div className="val-grid">
            <div className="val-card reveal d1">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
                </svg>
              </div>
              <h3>{t("philosophy.cards.vision.title")}</h3>
              <p>{t("philosophy.cards.vision.description")}</p>
            </div>
            <div className="val-card reveal d2">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z" />
                  <path d="M9 21h6M10 17v4M14 17v4" />
                </svg>
              </div>
              <h3>{t("philosophy.cards.philosophy.title")}</h3>
              <p>{t("philosophy.cards.philosophy.description")}</p>
            </div>
            <div className="val-card reveal d3">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2l2.5 6.5L21 9l-5 4.5L17.5 21 12 17l-5.5 4L8 13.5 3 9l6.5-.5z" />
                </svg>
              </div>
              <h3>{t("philosophy.cards.different.title")}</h3>
              <p>{t("philosophy.cards.different.description")}</p>
            </div>
          </div>
          <div style={{ marginTop: "46px" }} className="reveal">
            <h4 style={{ fontSize: ".82rem", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--navy)", marginBottom: "14px", textAlign: "center" }}>{t("philosophy.clients.title")}</h4>
            <div className="client-types" style={{ justifyContent: "center" }}>
              <span className="ct-chip"><b>·</b> {t("philosophy.clients.items.hospitality")}</span>
              <span className="ct-chip"><b>·</b> {t("philosophy.clients.items.realEstate")}</span>
              <span className="ct-chip"><b>·</b> {t("philosophy.clients.items.saas")}</span>
              <span className="ct-chip"><b>·</b> {t("philosophy.clients.items.retail")}</span>
              <span className="ct-chip"><b>·</b> {t("philosophy.clients.items.services")}</span>
              <span className="ct-chip"><b>·</b> {t("philosophy.clients.items.startups")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* team */}
      <EditableGroup capability="settings" visible={teamVisible}>
        <Editable
        capability="settings"
        label={tAdmin("about.team")}
        fields={teamFields}
        onSave={saveAboutDetails}
        render={<section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{localizedAboutText("team_eyebrow", t("team.eyebrow"))}</span>
            <h2>{teamTitle || t.rich("team.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h2>
          </div>
          <div className="team-row">
            {teamMembers.map((member, index) => (
              <TeamMemberCard index={index} key={member.fieldPrefix} member={member} />
            ))}
          </div>
        </div>
      </section>}
        />
      </EditableGroup>

      {/* stats band */}
      <Editable
        capability="settings"
        label={tAdmin("about.stats")}
        fields={[
          ...aboutCounters.map((counter) => ({
            name: counter.field,
            label: tAdmin(`about.${counter.field}`),
            value: counter.value,
            dir: "ltr" as const,
          })),
        ]}
        onSave={saveAboutDetails}
        render={<section className="stats pad-sm">
        <div className="wrap">
          <div className="stats-grid">
            {aboutCounters.map((counter, index) => (
              <div className={`stat reveal d${index + 1}`} key={counter.field}>
                <div className="num" data-count={counter.value} data-suffix={counter.suffix}>{counter.value}{counter.suffix}</div>
                <div className="lbl">{counter.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>}
      />

      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "20ch", margin: "0 auto 18px" }}>{t("cta.title")}</h2>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "18px auto 0" }}>
              {t("cta.button")} <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function TeamMemberCard({ index, member }: Readonly<{ index: number; member: TeamMember }>) {
  return (
    <div className={`team-card reveal d${index + 1}`}>
      {member.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- Team imagery is configured by the admin.
        <img className="team-av" alt={member.name} src={member.avatarUrl} />
      ) : <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>}
      <h4>{member.name}</h4>
      <div className="role">{member.role}</div>
      {member.linkedInUrl ? (
        <div className="team-socs">
          <a aria-label={`${member.name} LinkedIn`} href={member.linkedInUrl} rel="noreferrer noopener" target="_blank">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
          </a>
        </div>
      ) : null}
    </div>
  );
}
