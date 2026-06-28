import { buildAlternates } from "@/i18n/metadata";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import "./about.css";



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
  const t = await getTranslations("About");

  return (
    <main>
      <header className="page-hero" data-screen-label="About Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.current")}</span>
          </div>
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1>{t.rich("hero.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h1>
          <p>{t("hero.description")}</p>
        </div>
      </header>

      {/* story */}
      <section className="pad bg-white">
        <div className="wrap about-grid">
          <div className="about-copy reveal">
            <span className="eyebrow">{t("story.eyebrow")}</span>
            <h2>{t("story.title")}</h2>
            <p>{t.rich("story.p1", { accent: (chunks) => <em>{chunks}</em> })}</p>
            <p>{t("story.p2")}</p>
            <div className="about-stats">
              <div className="as"><b>12</b><span>{t("story.stats.team")}</span></div>
              <div className="as"><b>14</b><span>{t("story.stats.countries")}</span></div>
              <div className="as"><b>4.9</b><span>{t("story.stats.rating")}</span></div>
            </div>
          </div>
          <div className="reveal d2">
            <div className="ph" style={{ aspectRatio: "4/5", borderRadius: "var(--r-lg)" }}>
              <div className="ph-label">
                <b>Studio / Team Photo</b>portrait orientation<br />drop 900 × 1125px
              </div>
            </div>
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
      <section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("team.eyebrow")}</span>
            <h2>{t.rich("team.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h2>
          </div>
          <div className="team-row">
            <div className="team-card reveal d1">
              <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>
              <h4>{t("team.members.founder.name")}</h4>
              <div className="role">{t("team.members.founder.role")}</div>
              <div className="team-socs">
                <a href="#">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
                </a>
              </div>
            </div>
            <div className="team-card reveal d2">
              <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>
              <h4>{t("team.members.lead.name")}</h4>
              <div className="role">{t("team.members.lead.role")}</div>
              <div className="team-socs">
                <a href="#">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
                </a>
              </div>
            </div>
            <div className="team-card reveal d3">
              <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>
              <h4>{t("team.members.designer.name")}</h4>
              <div className="role">{t("team.members.designer.role")}</div>
              <div className="team-socs">
                <a href="#">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
                </a>
              </div>
            </div>
            <div className="team-card reveal d4">
              <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>
              <h4>{t("team.members.manager.name")}</h4>
              <div className="role">{t("team.members.manager.role")}</div>
              <div className="team-socs">
                <a href="#">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* stats band */}
      <section className="stats pad-sm">
        <div className="wrap">
          <div className="stats-grid">
            <div className="stat reveal d1"><div className="num" data-count="120" data-suffix="+">0</div><div className="lbl">{t("stats.projects")}</div></div>
            <div className="stat reveal d2"><div className="num" data-count="60" data-suffix="+">0</div><div className="lbl">{t("stats.brands")}</div></div>
            <div className="stat reveal d3"><div className="num" data-count="8" data-suffix="+">0</div><div className="lbl">{t("stats.years")}</div></div>
            <div className="stat reveal d4"><div className="num" data-count="98" data-suffix="%">0</div><div className="lbl">{t("stats.retention")}</div></div>
          </div>
        </div>
      </section>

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
