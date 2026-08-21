import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Metadata } from "next";
import { FullContactForm } from "@/components/FullContactForm";
import { Editable } from "@/components/admin-edit/Editable";
import { getPublicContact } from "@/lib/public/settings";
import { updateContactInline } from "@/lib/settings/actions";

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.contact" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/contact"),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tAdmin, contact] = await Promise.all([
    getTranslations("Contact"),
    getTranslations("Admin.settings"),
    getPublicContact(),
  ]);

  async function saveContactDetails(values: Record<string, string>) {
    "use server";
    return updateContactInline(values);
  }

  return (
    <section className="contact" style={{ padding: "160px 0 100px" }} data-screen-label="Contact">
      <div className="wrap contact-grid">
        <Editable
          capability="settings"
          label={tAdmin("sections.contact")}
          fields={[
            { name: "email", label: tAdmin("fields.email"), value: contact.email || "hello@qatra.agency", dir: "ltr" },
            { name: "phone", label: tAdmin("fields.phone"), value: contact.phone || "", dir: "ltr" },
            { name: "whatsapp", label: tAdmin("fields.whatsapp"), value: contact.whatsapp || "", dir: "ltr" },
            { name: "address_en", label: tAdmin("fields.address_en"), value: contact.address_en || "", dir: "ltr" },
            { name: "address_ar", label: tAdmin("fields.address_ar"), value: contact.address_ar || "", dir: "rtl" },
            { name: "hours_en", label: tAdmin("fields.hours_en"), value: contact.hours_en || "", dir: "ltr" },
            { name: "hours_ar", label: tAdmin("fields.hours_ar"), value: contact.hours_ar || "", dir: "rtl" },
            { name: "instagram", label: tAdmin("fields.instagram"), value: contact.instagram || "", dir: "ltr" },
            { name: "facebook", label: tAdmin("fields.facebook"), value: contact.facebook || "", dir: "ltr" },
            { name: "linkedin", label: tAdmin("fields.linkedin"), value: contact.linkedin || "", dir: "ltr" },
            { name: "behance", label: tAdmin("fields.behance"), value: contact.behance || "", dir: "ltr" },
            { name: "tiktok", label: tAdmin("fields.tiktok"), value: contact.tiktok || "", dir: "ltr" },
            { name: "youtube", label: tAdmin("fields.youtube"), value: contact.youtube || "", dir: "ltr" },
          ]}
          onSave={saveContactDetails}
          render={<div className="contact-copy reveal">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.current")}</span>
          </div>
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h2>
            {t.rich("hero.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}
          </h2>
          <p>{t("hero.description")}</p>
          <div className="contact-list">
            <div className="ci">
              <span className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 6l-10 7L2 6" />
                </svg>
              </span>
              <div>
                <b>
                  <a href={`mailto:${contact.email || "hello@qatra.agency"}`}>{contact.email || "hello@qatra.agency"}</a>
                </b>
                <span>{t("info.email.label")}</span>
              </div>
            </div>
            {contact.phone ? <div className="ci">
              <span className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3.1-8.7A2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
                </svg>
              </span>
              <div>
                <b>{contact.phone}</b>
                <span>{locale === "ar" ? (contact.hours_ar || contact.hours_en || t("info.phone.label")) : (contact.hours_en || contact.hours_ar || t("info.phone.label"))}</span>
              </div>
            </div> : null}
            {contact.address_en || contact.address_ar ? <div className="ci">
              <span className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <div>
                <b>{locale === "ar" ? (contact.address_ar || contact.address_en) : (contact.address_en || contact.address_ar)}</b>
                <span>{t("info.hq.label")}</span>
              </div>
            </div> : null}
          </div>
          <div className="contact-chips">
            {contact.whatsapp ? <a
              href={
                contact.whatsapp.startsWith("http") || contact.whatsapp.includes("wa.me")
                  ? contact.whatsapp
                  : `https://wa.me/${contact.whatsapp.replace(/\+/g, "").replace(/\s/g, "")}`
              } 
              target="_blank"
              rel="noopener noreferrer"
              className="cc-chip wa"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M.1 24l1.7-6.2A11.9 11.9 0 1112 24a11.8 11.8 0 01-5.7-1.5L.1 24zM6.6 20l.4.2a9.9 9.9 0 005 1.4 9.9 9.9 0 10-9.9-9.9 9.9 9.9 0 001.5 5.2l.3.4-1 3.6 3.6-.9zm11.4-5.5c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.2-.6.8-.8 1-.3.2-.5 0a8 8 0 01-2.4-1.5 9 9 0 01-1.6-2c-.2-.3 0-.4.1-.6l.4-.4.3-.5a.5.5 0 000-.5l-.8-1.9c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1A4.9 4.9 0 009 12.3a11 11 0 004.2 3.7c2 .9 2 .6 2.4.5a2.5 2.5 0 001.6-1.1 2 2 0 00.2-1.1c-.1-.2-.3-.2-.5-.3z" />
              </svg>{" "}
              {t("chips.whatsapp")}
            </a> : null}
            <a href={`mailto:${contact.email || "hello@qatra.agency"}`} className="cc-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M22 6l-10 7L2 6" />
              </svg>{" "}
              {t("chips.email")}
            </a>
            {(!contact.instagram && !contact.facebook && !contact.linkedin && !contact.behance && !contact.tiktok && !contact.youtube) ? null : (
              <>
                {contact.instagram && (
                  <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="cc-chip">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                    </svg>{" "}
                    {t("chips.instagram")}
                  </a>
                )}
                {contact.facebook && (
                  <a href={contact.facebook} target="_blank" rel="noopener noreferrer" className="cc-chip">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>{" "}
                    Facebook
                  </a>
                )}
                {contact.linkedin && (
                  <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="cc-chip">
                    <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: "1.2em", height: "1.2em" }}>
                      <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" />
                    </svg>{" "}
                    LinkedIn
                  </a>
                )}
                {contact.behance && (
                  <a href={contact.behance} target="_blank" rel="noopener noreferrer" className="cc-chip">
                    <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: "1.2em", height: "1.2em" }}>
                      <path d="M22 17.5c0 1.93-1.57 3.5-3.5 3.5H5.5C3.57 21 2 19.43 2 17.5V6.5C2 4.57 3.57 3 5.5 3h13c1.93 0 3.5 1.57 3.5 3.5v11zM11.66 12.63c.27-.47.4-1.04.4-1.72 0-1.28-.68-1.95-2.04-2.02h-4.3v7.35h4.15c1.47 0 2.22-.72 2.22-2.17 0-.58-.14-1.07-.43-1.44zm-3.32-2.31h1.56c.45 0 .7.18.7.55 0 .36-.25.55-.7.55H8.34v-1.1zm1.75 3.54H8.34v-1.33h1.75c.49 0 .76.19.76.59 0 .42-.27.74-.76.74zm7.64-2.92h-3.41c.08-.66.52-1.08 1.25-1.08.68 0 1.07.33 1.15.86h1.01c-.1-.98-.86-1.73-2.16-1.73-1.42 0-2.31 1.01-2.31 2.49s.89 2.53 2.37 2.53c1.37 0 2.18-.8 2.23-1.92h-1.02c-.08.57-.49.92-1.21.92-.77 0-1.26-.48-1.29-1.2H17.8l-.09-.27zm-2.96-.65h2.02c-.06.39-.34.65-.92.65-.58 0-.97-.24-1.1-.65zM14.6 7.42h2.57v.75H14.6v-.75z" />
                    </svg>{" "}
                    Behance
                  </a>
                )}
                {contact.tiktok && (
                  <a href={contact.tiktok} target="_blank" rel="noopener noreferrer" className="cc-chip">
                    <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: "1.2em", height: "1.2em" }}>
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23a7.22 7.22 0 0 0 3.97 2.5v3.9c-.83-.09-1.65-.35-2.42-.71-.85-.41-1.6-1.01-2.19-1.75v5.89a7.06 7.06 0 0 1-2.28 5.17c-1.44 1.3-3.37 2.01-5.32 1.95a7.07 7.07 0 0 1-5.11-2.39c-1.29-1.46-1.99-3.4-1.91-5.35a7.07 7.07 0 0 1 2.39-5.12c1.47-1.28 3.42-1.97 5.38-1.89.01 1.41-.01 2.82.01 4.23a2.83 2.83 0 0 0-2.21 2.76c.03.77.38 1.49.96 1.99a2.84 2.84 0 0 0 3.86-.06c.6-.53.93-1.29.9-2.09V0z" />
                    </svg>{" "}
                    TikTok
                  </a>
                )}
                {contact.youtube && (
                  <a href={contact.youtube} target="_blank" rel="noopener noreferrer" className="cc-chip">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25a29 29 0 0 0-.46-5.33z" />
                      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" />
                    </svg>{" "}
                    YouTube
                  </a>
                )}
              </>
            )}
          </div>
          </div>}
        />
        <FullContactForm />
      </div>
    </section>
  );
}
