import { buildAlternates } from "@/i18n/metadata";
import { Editable } from "@/components/admin-edit/Editable";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pickLocalized } from "@/lib/public/i18n-content";
import { getPublishedServices } from "@/lib/public/queries";
import { getPublicMarketing } from "@/lib/public/settings";
import { saveMarqueeInline } from "@/lib/settings/actions";
import type { Enums } from "@/lib/supabase/database.types";
import "./services.css";

export const revalidate = 600;


export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.services" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/services"),
  };
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Services");
  const tAdmin = await getTranslations("Admin");
  const publishedServices = await getPublishedServices();
  const marketing = await getPublicMarketing();

  const starSep = <span className="sep"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" /></svg></span>;
  const marqueeEn = marketing.marquee.map((item) => item.en).join("\n");
  const marqueeAr = marketing.marquee.map((item) => item.ar).join("\n");

  return (
    <main>
      <header className="page-hero" data-screen-label="Services Hero">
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

      {/* marquee */}
      <Editable
        capability="settings"
        label={tAdmin("settings.marketing.marqueeSection")}
        fields={[
          {
            name: "marquee_en",
            label: tAdmin("settings.marketing.marqueeEn"),
            value: marqueeEn,
            dir: "ltr",
            multiline: true,
          },
          {
            name: "marquee_ar",
            label: tAdmin("settings.marketing.marqueeAr"),
            value: marqueeAr,
            dir: "rtl",
            multiline: true,
          },
        ]}
        onSave={saveMarqueeInline}
        render={(
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track" id="marquee">
              {marketing.marquee.length > 0 ? (
                marketing.marquee.map((item, i) => (
                  <span key={i}>{item[locale as "en" | "ar"]} {starSep}</span>
                ))
              ) : (
                <>
                  <span>{t("marquee.appDesign")} {starSep}</span>
                  <span>{t("marquee.webDesign")} {starSep}</span>
                  <span>{t("marquee.socialMedia")} {starSep}</span>
                  <span>{t("marquee.marketingStrategy")} {starSep}</span>
                  <span>{t("marquee.branding")} {starSep}</span>
                  <span>{t("marquee.uiUx")} {starSep}</span>
                </>
              )}
            </div>
          </div>
        )}
      />

      {/* DETAILED SERVICES */}
      <section className="pad-sm bg-white">
        <div className="wrap">

          <article className="svc-detail reveal" id="app">
            <div className="sd-body">
              <span className="num-tag">{t("details.appDesign.tag")}</span>
              <h2>{t("details.appDesign.title")}</h2>
              <p>{t("details.appDesign.description")}</p>
              <div className="sd-cols">
                <div>
                  <h4>{t("details.whoItsFor")}</h4>
                  <ul>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.appDesign.whoList.startups")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.appDesign.whoList.redesign")}</li>
                  </ul>
                </div>
                <div>
                  <h4>{t("details.whatsIncluded")}</h4>
                  <ul>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.appDesign.includedList.ux")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.appDesign.includedList.hifi")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.appDesign.includedList.system")}</li>
                  </ul>
                </div>
              </div>
              <div className="sd-steps"><span className="sd-step"><b>1</b> {t("details.appDesign.steps.s1")}</span><span className="sd-step"><b>2</b> {t("details.appDesign.steps.s2")}</span><span className="sd-step"><b>3</b> {t("details.appDesign.steps.s3")}</span><span className="sd-step"><b>4</b> {t("details.appDesign.steps.s4")}</span><span className="sd-step"><b>5</b> {t("details.appDesign.steps.s5")}</span></div>
              <Link href="/contact" className="btn btn-primary btn-sm">{t("cta.button")}</Link>
              <p className="sd-related">{t("details.relatedWork")} <Link href="/work/signal">Signal Vault →</Link></p>
            </div>
            <div className="sd-media"><div className="ph"><div className="ph-label"><b>App Design</b>UI screens mockup<br />drop 1200 × 900px</div></div></div>
          </article>

          <article className="svc-detail reveal" id="web">
            <div className="sd-body">
              <span className="num-tag">{t("details.webDesign.tag")}</span>
              <h2>{t("details.webDesign.title")}</h2>
              <p>{t("details.webDesign.description")}</p>
              <div className="sd-cols">
                <div>
                  <h4>{t("details.whoItsFor")}</h4>
                  <ul>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.webDesign.whoList.flagship")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.webDesign.whoList.dated")}</li>
                  </ul>
                </div>
                <div>
                  <h4>{t("details.whatsIncluded")}</h4>
                  <ul>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.webDesign.includedList.responsive")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.webDesign.includedList.copy")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.webDesign.includedList.build")}</li>
                  </ul>
                </div>
              </div>
              <div className="sd-steps"><span className="sd-step"><b>1</b> {t("details.webDesign.steps.s1")}</span><span className="sd-step"><b>2</b> {t("details.webDesign.steps.s2")}</span><span className="sd-step"><b>3</b> {t("details.webDesign.steps.s3")}</span><span className="sd-step"><b>4</b> {t("details.webDesign.steps.s4")}</span><span className="sd-step"><b>5</b> {t("details.webDesign.steps.s5")}</span></div>
              <Link href="/contact" className="btn btn-primary btn-sm">{t("cta.button")}</Link>
              <p className="sd-related">{t("details.relatedWork")} <Link href="/work/signal">Signal Vault →</Link></p>
            </div>
            <div className="sd-media"><div className="ph"><div className="ph-label"><b>Web Design</b>website mockup<br />drop 1200 × 900px</div></div></div>
          </article>

          <article className="svc-detail reveal" id="social">
            <div className="sd-body">
              <span className="num-tag">{t("details.socialMedia.tag")}</span>
              <h2>{t("details.socialMedia.title")}</h2>
              <p>{t("details.socialMedia.description")}</p>
              <div className="sd-cols">
                <div>
                  <h4>{t("details.whoItsFor")}</h4>
                  <ul>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.socialMedia.whoList.noTime")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.socialMedia.whoList.sharper")}</li>
                  </ul>
                </div>
                <div>
                  <h4>{t("details.whatsIncluded")}</h4>
                  <ul>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.socialMedia.includedList.calendar")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.socialMedia.includedList.design")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.socialMedia.includedList.community")}</li>
                  </ul>
                </div>
              </div>
              <div className="sd-steps"><span className="sd-step"><b>1</b> {t("details.socialMedia.steps.s1")}</span><span className="sd-step"><b>2</b> {t("details.socialMedia.steps.s2")}</span><span className="sd-step"><b>3</b> {t("details.socialMedia.steps.s3")}</span><span className="sd-step"><b>4</b> {t("details.socialMedia.steps.s4")}</span><span className="sd-step"><b>5</b> {t("details.socialMedia.steps.s5")}</span></div>
              <Link href="/contact" className="btn btn-primary btn-sm">{t("cta.button")}</Link>
              <p className="sd-related">{t("details.relatedWork")} <Link href="/work/miso">Miso &amp; Morning →</Link></p>
            </div>
            <div className="sd-media"><div className="ph"><div className="ph-label"><b>Social Media</b>content grid mockup<br />drop 1200 × 900px</div></div></div>
          </article>

          <article className="svc-detail reveal" id="strategy">
            <div className="sd-body">
              <span className="num-tag">{t("details.strategy.tag")}</span>
              <h2>{t("details.strategy.title")}</h2>
              <p>{t("details.strategy.description")}</p>
              <div className="sd-cols">
                <div>
                  <h4>{t("details.whoItsFor")}</h4>
                  <ul>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.strategy.whoList.unsure")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.strategy.whoList.roadmap")}</li>
                  </ul>
                </div>
                <div>
                  <h4>{t("details.whatsIncluded")}</h4>
                  <ul>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.strategy.includedList.research")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.strategy.includedList.messaging")}</li>
                    <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>{t("details.strategy.includedList.plan")}</li>
                  </ul>
                </div>
              </div>
              <div className="sd-steps"><span className="sd-step"><b>1</b> {t("details.strategy.steps.s1")}</span><span className="sd-step"><b>2</b> {t("details.strategy.steps.s2")}</span><span className="sd-step"><b>3</b> {t("details.strategy.steps.s3")}</span><span className="sd-step"><b>4</b> {t("details.strategy.steps.s4")}</span><span className="sd-step"><b>5</b> {t("details.strategy.steps.s5")}</span></div>
              <Link href="/contact" className="btn btn-primary btn-sm">{t("cta.button")}</Link>
              <p className="sd-related">{t("details.relatedWork")} <Link href="/work/haven">Haven &amp; Hill →</Link></p>
            </div>
            <div className="sd-media"><div className="ph"><div className="ph-label"><b>Marketing Strategy</b>strategy board mockup<br />drop 1200 × 900px</div></div></div>
          </article>

        </div>
      </section>

      {/* SECONDARY SERVICES GRID */}
      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("secondary.eyebrow")}</span>
            <h2>{t.rich("secondary.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h2>
          </div>
          <div className="svc-grid cols-3">
            {publishedServices.length > 0 ? (
              publishedServices.map((service, index) => (
                <div className={`svc-card reveal d${(index % 3) + 1}`} key={service.id}>
                  <div className="svc-ico">{serviceIcon(service.category)}</div>
                  <h3>{pickLocalized(locale, service.title_en, service.title_ar)}</h3>
                  <p>{pickLocalized(locale, service.summary_en, service.summary_ar)}</p>
                  <Link href="/contact" className="svc-more">{t("secondary.requestService")} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>
                </div>
              ))
            ) : (
              <>
                <div className="svc-card reveal d1"><div className="svc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2l2.5 6.5L21 9l-5 4.5L17.5 21 12 17l-5.5 4L8 13.5 3 9l6.5-.5z" /></svg></div><h3>{t("secondary.branding.title")}</h3><p>{t("secondary.branding.description")}</p><Link href="/contact" className="svc-more">{t("secondary.requestService")} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></div>
                <div className="svc-card reveal d2"><div className="svc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg></div><h3>{t("secondary.uiux.title")}</h3><p>{t("secondary.uiux.description")}</p><Link href="/contact" className="svc-more">{t("secondary.requestService")} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></div>
                <div className="svc-card reveal d3"><div className="svc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h16v6H4zM4 14h10v6H4z" /></svg></div><h3>{t("secondary.landing.title")}</h3><p>{t("secondary.landing.description")}</p><Link href="/contact" className="svc-more">{t("secondary.requestService")} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></div>
                <div className="svc-card reveal d1"><div className="svc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="21" r="1" /><circle cx="18" cy="21" r="1" /><path d="M3 3h2l2.5 13h11L21 7H6" /></svg></div><h3>{t("secondary.ecommerce.title")}</h3><p>{t("secondary.ecommerce.description")}</p><Link href="/contact" className="svc-more">{t("secondary.requestService")} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></div>
                <div className="svc-card reveal d2"><div className="svc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12a9 9 0 11-6.2-8.5" /><path d="M21 3v6h-6" /></svg></div><h3>{t("secondary.redesign.title")}</h3><p>{t("secondary.redesign.description")}</p><Link href="/contact" className="svc-more">{t("secondary.requestService")} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></div>
                <div className="svc-card reveal d3"><div className="svc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18z" /><path d="M2 2l7.6 7.6" /><circle cx="11" cy="11" r="2" /></svg></div><h3>{t("secondary.graphic.title")}</h3><p>{t("secondary.graphic.description")}</p><Link href="/contact" className="svc-more">{t("secondary.requestService")} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <span className="eyebrow" style={{ justifyContent: "center" }}>{t("cta.eyebrow")}</span>
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "20ch", margin: "18px auto" }}>{t("cta.title")}</h2>
            <p style={{ color: "rgba(255,255,255,.75)", maxWidth: "46ch", margin: "0 auto 30px" }}>{t("cta.description")}</p>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "0 auto" }}>
              {t("cta.button")} <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function serviceIcon(category: Enums<"service_category">) {
  if (category === "uiux") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg>;
  }

  if (category === "landing_page" || category === "web") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h16v6H4zM4 14h10v6H4z" /></svg>;
  }

  if (category === "ecommerce") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="21" r="1" /><circle cx="18" cy="21" r="1" /><path d="M3 3h2l2.5 13h11L21 7H6" /></svg>;
  }

  if (category === "redesign" || category === "strategy") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12a9 9 0 11-6.2-8.5" /><path d="M21 3v6h-6" /></svg>;
  }

  if (category === "graphic" || category === "social") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18z" /><path d="M2 2l7.6 7.6" /><circle cx="11" cy="11" r="2" /></svg>;
  }

  if (category === "mobile") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 18h4" /></svg>;
  }

  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2l2.5 6.5L21 9l-5 4.5L17.5 21 12 17l-5.5 4L8 13.5 3 9l6.5-.5z" /></svg>;
}
