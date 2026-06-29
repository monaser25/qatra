import { buildAlternates } from "@/i18n/metadata";
import { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import ThemeToggle from "../ThemeToggle";
import { CountUp } from "@/components/CountUp";
import { setRequestLocale, getTranslations } from "next-intl/server";
import "./miso.css";



export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.workMiso" });
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("ogTitle"), description: t("ogDescription"), images: [{ url: "assets/cases/miso-og.jpg" }] },
    alternates: buildAlternates(locale, "/work/miso"),
  };
}

export default async function CaseMisoPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("WorkMiso");

  const themeConfig = {
    theme: "#E0902F",
    themeD: "#c2761b",
    themeSoft: "#fbe9cf",
    themeBg: "#36251a",
    themeInk: "#2a1c0c"
  };

  return (
    <>
      {/* ===== CASE HERO (themed) ===== */}
      <header className="cs-hero" data-screen-label="Case Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6"/></svg>
            <Link href="/portfolio">{t("crumbs.work")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6"/></svg>
            <span>Miso &amp; Morning</span>
          </div>
          <span className="eyebrow" style={{ color: "var(--theme)" }}>{t("hero.eyebrow")}</span>
          <h1>Miso &amp; Morning</h1>
          <p className="sub">{t("hero.description")}</p>
          <div className="cs-tags">
            <span className="tag">{t("hero.tags.t1")}</span>
            <span className="tag">{t("hero.tags.t2")}</span>
            <span className="tag">{t("hero.tags.t3")}</span>
          </div>
          <ThemeToggle themeConfig={themeConfig} />
          <div className="cs-cover">
            <div className="ph" style={{ borderRadius: "var(--r-lg) var(--r-lg) 0 0" }}>
              <div className="ph-label">
                <b>Miso &amp; Morning — Hero / Cover</b>
                wide brand-board or storefront photo · drop 2100 × 900px
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ===== FACTS ===== */}
      <section className="bg-off" style={{ paddingBottom: "clamp(60px,7vw,90px)" }}>
        <div className="wrap">
          <div className="cs-facts reveal">
            <div className="cs-fact"><b>{t("facts.type.label")}</b><span>{t("facts.type.value")}</span></div>
            <div className="cs-fact"><b>{t("facts.industry.label")}</b><span>{t("facts.industry.value")}</span></div>
            <div className="cs-fact"><b>{t("facts.duration.label")}</b><span>{t("facts.duration.value")}</span></div>
            <div className="cs-fact"><b>{t("facts.year.label")}</b><span>2025</span></div>
            <div className="cs-fact"><b>{t("facts.services.label")}</b><span>{t("facts.services.value")}</span></div>
          </div>
        </div>
      </section>

      {/* ===== PROBLEM / OBJECTIVE ===== */}
      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="cs-block reveal">
            <div>
              <span className="eyebrow">{t("challenge.eyebrow")}</span>
              <h2>{t.rich("challenge.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
              <p>{t("challenge.p1")}</p>
              <p>{t("challenge.p2")}</p>
            </div>
            <div>
              <span className="eyebrow">{t("objective.eyebrow")}</span>
              <h2>{t("objective.title")}</h2>
              <p>{t("objective.p1")}</p>
              <div className="cs-pills">
                <span className="cs-pill">{t("objective.pills.p1")}</span>
                <span className="cs-pill">{t("objective.pills.p2")}</span>
                <span className="cs-pill">{t("objective.pills.p3")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SOLUTION + GALLERY ===== */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="cs-block solo reveal" style={{ marginBottom: "46px" }}>
            <span className="eyebrow">{t("solution.eyebrow")}</span>
            <h2>{t("solution.title")}</h2>
            <p className="lead-p">{t("solution.p1")}</p>
          </div>
          <div className="cs-gallery reveal">
            <div className="ph" style={{ aspectRatio: "1/1" }}>
              <div className="ph-label">
                <b>Instagram grid</b>1:1 square · drop 1080 × 1080px<br/>
                <span style={{ opacity: 0.7 }}>assets/brand-mockups/miso-morning-instagram-grid.png</span>
              </div>
            </div>
            <div className="ph" style={{ aspectRatio: "1/1" }}>
              <div className="ph-label"><b>Brand identity board</b>1:1 square · drop 1080 × 1080px</div>
            </div>
            <div className="ph full" style={{ aspectRatio: "16/7" }}>
              <div className="ph-label">
                <b>Brand guidelines spread</b>wide · drop 1600 × 700px<br/>
                <span style={{ opacity: 0.7 }}>assets/brand-mockups/miso-morning-brand-identity.png</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ROLE ===== */}
      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="cs-block reveal">
            <div>
              <span className="eyebrow">{t("role.eyebrow")}</span>
              <h2>{t.rich("role.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
              <p>{t("role.p1")}</p>
            </div>
            <div className="cs-pills" style={{ alignContent: "flex-start" }}>
              <span className="cs-pill">{t("role.pills.p1")}</span>
              <span className="cs-pill">{t("role.pills.p2")}</span>
              <span className="cs-pill">{t("role.pills.p3")}</span>
              <span className="cs-pill">{t("role.pills.p4")}</span>
              <span className="cs-pill">{t("role.pills.p5")}</span>
              <span className="cs-pill">{t("role.pills.p6")}</span>
              <span className="cs-pill">{t("role.pills.p7")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RESULTS ===== */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("results.eyebrow")}</span>
            <h2>{t.rich("results.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
          </div>
          <div className="cs-result reveal">
            <div className="rc">
              <CountUp target={2} suffix="×" />
              <span>{t("results.items.i1")}</span>
            </div>
            <div className="rc">
              <CountUp target={180} suffix="%" />
              <span>{t("results.items.i2")}</span>
            </div>
            <div className="rc">
              <CountUp target={4} suffix=".9★" />
              <span>{t("results.items.i3")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIAL (themed) ===== */}
      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="cs-quote reveal">
            <div className="tst-stars" style={{ justifyContent: "center", color: "var(--theme)" }}>★★★★★</div>
            <p>{t("testimonial.quote")}</p>
            <div className="tst-by" style={{ justifyContent: "center" }}>
              <div className="tst-av ph" style={{ borderColor: "rgba(255,255,255,.3)" }}>
                <div className="ph-label" style={{ fontSize: ".55rem" }}>avatar</div>
              </div>
              <div style={{ textAlign: "start" }}>
                <b style={{ color: "#fff" }}>Maya R.</b>
                <span style={{ color: "rgba(255,255,255,.7)" }}>{t("testimonial.role")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RELATED ===== */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("related.eyebrow")}</span>
            <h2>{t.rich("related.title", { it: (chunks) => <span className="it or">{chunks}</span> })}</h2>
          </div>
          <div className="pf-grid">
            <Link href="/work/haven" className="pf-card c-sq reveal d1">
              <div className="pf-media">
                <div className="ph" style={{ aspectRatio: "4/3" }}>
                  <div className="ph-label"><b>Haven &amp; Hill</b>drop cover image</div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">Haven &amp; Hill</span>
                <span className="ct">{t("related.haven.category")}</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">{t("related.haven.tags.t1")}</span>
                  <span className="tag">{t("related.haven.tags.t2")}</span>
                </div>
                <h3>Haven &amp; Hill <span className="arr"><svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></span></h3>
              </div>
            </Link>
            <Link href="/work/signal" className="pf-card c-wide reveal d2">
              <div className="pf-media">
                <div className="ph dark-ph" style={{ aspectRatio: "16/9" }}>
                  <div className="ph-label"><b>Signal Vault</b>drop dashboard image</div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">Signal Vault</span>
                <span className="ct">{t("related.signal.category")}</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">{t("related.signal.tags.t1")}</span>
                  <span className="tag">{t("related.signal.tags.t2")}</span>
                </div>
                <h3>Signal Vault <span className="arr"><svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></span></h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== CTA (themed) ===== */}
      <section className="pad" style={{ background: "var(--theme-bg)" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "20ch", margin: "0 auto 18px" }}>{t("cta.title")}</h2>
            <p style={{ color: "rgba(255,255,255,.75)", maxWidth: "46ch", margin: "0 auto 30px" }}>{t("cta.description")}</p>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "0 auto" }}>
              {t("cta.button")} <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
