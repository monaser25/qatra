"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { updateMarketingSettings, type SettingsActionState } from "@/lib/settings/actions";
import type { PublicHero, MarqueeItem } from "@/lib/public/settings";

type MarketingSettingsFormProps = {
  initialHero: Partial<PublicHero>;
  initialMarquee: MarqueeItem[];
  locale: "en" | "ar";
};

const initialState: SettingsActionState = {
  status: "idle",
  messageKey: null,
};

export function MarketingSettingsForm({ initialHero, initialMarquee, locale }: MarketingSettingsFormProps) {
  const t = useTranslations("Admin");
  // Root translator: action messageKeys are full paths (e.g. "Admin.settings.success").
  const tRoot = useTranslations();
  const [state, formAction, pending] = useActionState(updateMarketingSettings, initialState);

  const initialMarqueeEn = initialMarquee.map(m => m.en).join("\n");
  const initialMarqueeAr = initialMarquee.map(m => m.ar).join("\n");

  return (
    <section className="admin-card content-stack" aria-labelledby="marketing-settings-form-title">
      <div>
        <h2 id="marketing-settings-form-title" style={{ fontSize: "1.5rem", margin: "10px 0 6px" }}>
          {t("settings.marketing.title")}
        </h2>
      </div>

      <form action={formAction} className="admin-form content-form" dir={locale === "ar" ? "rtl" : "ltr"}>
        {state.messageKey && state.status === "error" && (
          <p className="admin-alert" role="alert" aria-live="polite">
            {tRoot(state.messageKey)}
          </p>
        )}

        {state.messageKey && state.status === "success" && (
          <p
            className="admin-alert"
            style={{
              borderColor: "rgba(34, 139, 34, 0.24)",
              background: "rgba(34, 139, 34, 0.08)",
              color: "#1e5e1e",
            }}
            role="alert"
            aria-live="polite"
          >
            {tRoot(state.messageKey)}
          </p>
        )}

        {/* SECTION 1: Home Hero */}
        <fieldset className="content-fieldset">
          <legend>{t("settings.marketing.heroSection")}</legend>
          <div className="content-field-grid">
            <div className="admin-field">
              <label htmlFor="badge_en">{t("settings.marketing.badge")} (EN)</label>
              <input
                id="badge_en"
                name="badge_en"
                type="text"
                defaultValue={initialHero.badge_en || ""}
                dir="ltr"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="badge_ar">{t("settings.marketing.badge")} (AR)</label>
              <input
                id="badge_ar"
                name="badge_ar"
                type="text"
                defaultValue={initialHero.badge_ar || ""}
                dir="rtl"
              />
            </div>
            
            <div className="admin-field">
              <label htmlFor="title_en">{t("settings.marketing.heroTitle")} (EN)</label>
              <input
                id="title_en"
                name="title_en"
                type="text"
                defaultValue={initialHero.title_en || ""}
                dir="ltr"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="title_ar">{t("settings.marketing.heroTitle")} (AR)</label>
              <input
                id="title_ar"
                name="title_ar"
                type="text"
                defaultValue={initialHero.title_ar || ""}
                dir="rtl"
              />
            </div>

            <div className="admin-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="subtitle_en">{t("settings.marketing.subtitle")} (EN)</label>
              <input
                id="subtitle_en"
                name="subtitle_en"
                type="text"
                defaultValue={initialHero.subtitle_en || ""}
                dir="ltr"
              />
            </div>
            <div className="admin-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="subtitle_ar">{t("settings.marketing.subtitle")} (AR)</label>
              <input
                id="subtitle_ar"
                name="subtitle_ar"
                type="text"
                defaultValue={initialHero.subtitle_ar || ""}
                dir="rtl"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="cta_label_en">{t("settings.marketing.ctaLabel")} (EN)</label>
              <input
                id="cta_label_en"
                name="cta_label_en"
                type="text"
                defaultValue={initialHero.cta_label_en || ""}
                dir="ltr"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="cta_label_ar">{t("settings.marketing.ctaLabel")} (AR)</label>
              <input
                id="cta_label_ar"
                name="cta_label_ar"
                type="text"
                defaultValue={initialHero.cta_label_ar || ""}
                dir="rtl"
              />
            </div>
          </div>
        </fieldset>

        {/* SECTION 2: Services Marquee */}
        <fieldset className="content-fieldset">
          <legend>{t("settings.marketing.marqueeSection")}</legend>
          <p className="admin-muted" style={{ marginBottom: "1rem" }}>{t("settings.marketing.marqueeHelp")}</p>
          <div className="content-field-grid">
            <div className="admin-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="marquee_en">{t("settings.marketing.marqueeEn")}</label>
              <textarea
                id="marquee_en"
                name="marquee_en"
                defaultValue={initialMarqueeEn}
                dir="ltr"
                rows={6}
              />
            </div>
            <div className="admin-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="marquee_ar">{t("settings.marketing.marqueeAr")}</label>
              <textarea
                id="marquee_ar"
                name="marquee_ar"
                defaultValue={initialMarqueeAr}
                dir="rtl"
                rows={6}
              />
            </div>
          </div>
        </fieldset>

        <div className="content-form-actions">
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? t("settings.submitting") : t("settings.marketing.submit")}
          </button>
        </div>
      </form>
    </section>
  );
}
