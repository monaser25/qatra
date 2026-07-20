"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { updateContactSettings, type SettingsActionState } from "@/lib/settings/actions";
import type { PublicContact } from "@/lib/public/settings";

type ContactSettingsFormProps = {
  initialValues: Partial<PublicContact>;
  locale: "en" | "ar";
};

const initialState: SettingsActionState = {
  status: "idle",
  messageKey: null,
};

export function ContactSettingsForm({ initialValues, locale }: ContactSettingsFormProps) {
  const t = useTranslations("Admin");
  const tRoot = useTranslations();
  const [state, formAction, pending] = useActionState(updateContactSettings, initialState);

  return (
    <section className="admin-card content-stack" aria-labelledby="settings-form-title">
      <div>
        <span className="admin-badge">{t("nav.settings")}</span>
        <h1 id="settings-form-title" style={{ fontSize: "2rem", margin: "10px 0 6px" }}>
          {t("settings.title")}
        </h1>
        <p className="admin-muted" style={{ margin: 0 }}>
          {t("settings.subtitle")}
        </p>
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

        {/* SECTION 1: Contact */}
        <fieldset className="content-fieldset">
          <legend>{t("settings.sections.contact")}</legend>
          <div className="content-field-grid">
            <div className="admin-field">
              <label htmlFor="email">{t("settings.fields.email")}</label>
              <input
                id="email"
                name="email"
                type="email"
                defaultValue={initialValues.email || ""}
                dir="ltr"
                placeholder="hello@qatra.agency"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="phone">{t("settings.fields.phone")}</label>
              <input
                id="phone"
                name="phone"
                type="text"
                defaultValue={initialValues.phone || ""}
                dir="ltr"
                placeholder="+1 (415) 555-0148"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="whatsapp">{t("settings.fields.whatsapp")}</label>
              <input
                id="whatsapp"
                name="whatsapp"
                type="text"
                defaultValue={initialValues.whatsapp || ""}
                dir="ltr"
                placeholder="14155550148"
              />
            </div>
          </div>
        </fieldset>

        {/* SECTION 2: Address & Hours */}
        <fieldset className="content-fieldset">
          <legend>{t("settings.sections.address")}</legend>
          <div className="content-field-grid">
            <div className="admin-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="address_en">{t("settings.fields.address_en")}</label>
              <input
                id="address_en"
                name="address_en"
                type="text"
                defaultValue={initialValues.address_en || ""}
                dir="ltr"
                placeholder="HQ in New York, USA"
              />
            </div>
            <div className="admin-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="address_ar">{t("settings.fields.address_ar")}</label>
              <input
                id="address_ar"
                name="address_ar"
                type="text"
                defaultValue={initialValues.address_ar || ""}
                dir="rtl"
                placeholder="المقر في نيويورك، أمريكا"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="hours_en">{t("settings.fields.hours_en")}</label>
              <input
                id="hours_en"
                name="hours_en"
                type="text"
                defaultValue={initialValues.hours_en || ""}
                dir="ltr"
                placeholder="Mon–Fri, 9am–6pm"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="hours_ar">{t("settings.fields.hours_ar")}</label>
              <input
                id="hours_ar"
                name="hours_ar"
                type="text"
                defaultValue={initialValues.hours_ar || ""}
                dir="rtl"
                placeholder="الاثنين–الجمعة، 9ص–6م"
              />
            </div>
          </div>
        </fieldset>

        {/* SECTION 3: Social Links */}
        <fieldset className="content-fieldset">
          <legend>{t("settings.sections.social")}</legend>
          <div className="content-field-grid">
            <div className="admin-field">
              <label htmlFor="instagram">{t("settings.fields.instagram")}</label>
              <input
                id="instagram"
                name="instagram"
                type="url"
                defaultValue={initialValues.instagram || ""}
                dir="ltr"
                placeholder="https://instagram.com/username"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="facebook">{t("settings.fields.facebook")}</label>
              <input
                id="facebook"
                name="facebook"
                type="url"
                defaultValue={initialValues.facebook || ""}
                dir="ltr"
                placeholder="https://facebook.com/page"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="linkedin">{t("settings.fields.linkedin")}</label>
              <input
                id="linkedin"
                name="linkedin"
                type="url"
                defaultValue={initialValues.linkedin || ""}
                dir="ltr"
                placeholder="https://linkedin.com/company/name"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="behance">{t("settings.fields.behance")}</label>
              <input
                id="behance"
                name="behance"
                type="url"
                defaultValue={initialValues.behance || ""}
                dir="ltr"
                placeholder="https://behance.net/username"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="tiktok">{t("settings.fields.tiktok")}</label>
              <input
                id="tiktok"
                name="tiktok"
                type="url"
                defaultValue={initialValues.tiktok || ""}
                dir="ltr"
                placeholder="https://tiktok.com/@username"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="youtube">{t("settings.fields.youtube")}</label>
              <input
                id="youtube"
                name="youtube"
                type="url"
                defaultValue={initialValues.youtube || ""}
                dir="ltr"
                placeholder="https://youtube.com/channel"
              />
            </div>
          </div>
        </fieldset>

        {/* SECTION 4: CTA Text */}
        <fieldset className="content-fieldset">
          <legend>{t("settings.sections.cta")}</legend>
          <div className="content-field-grid">
            <div className="admin-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="cta_text_en">{t("settings.fields.cta_text_en")}</label>
              <input
                id="cta_text_en"
                name="cta_text_en"
                type="text"
                defaultValue={initialValues.cta_text_en || ""}
                dir="ltr"
                placeholder="Book a Call"
              />
            </div>
            <div className="admin-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="cta_text_ar">{t("settings.fields.cta_text_ar")}</label>
              <input
                id="cta_text_ar"
                name="cta_text_ar"
                type="text"
                defaultValue={initialValues.cta_text_ar || ""}
                dir="rtl"
                placeholder="احجز مكالمة"
              />
            </div>
          </div>
        </fieldset>

        <div className="content-form-actions">
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? t("settings.submitting") : t("settings.submit")}
          </button>
        </div>
      </form>
    </section>
  );
}
