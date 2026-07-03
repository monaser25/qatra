import { useTranslations } from "next-intl";

import { Editable } from "@/components/admin-edit/Editable";
import { Link } from "@/i18n/navigation";
import type { PublicContact } from "@/lib/public/settings";
import { saveContactInline } from "@/lib/settings/actions";

type SiteFooterProps = {
  contact?: PublicContact;
};

export function SiteFooter({ contact }: SiteFooterProps) {
  const t = useTranslations("Footer");
  const tAdmin = useTranslations("Admin");

  // Determine if we should show settings socials or fallback socials
  const hasSocialSettings = contact && (
    contact.instagram ||
    contact.facebook ||
    contact.linkedin ||
    contact.behance ||
    contact.tiktok ||
    contact.youtube
  );

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link href="/" className="logo" style={{ color: "#fff" }}>
              <span className="mark">S</span>
              <span>
                {t("brandName")}
                <small>{t("brandTagline")}</small>
              </span>
            </Link>
            <p>{t("description")}</p>
            <Editable
              capability="settings"
              label={tAdmin("settings.sections.social")}
              fields={[
                {
                  name: "email",
                  label: tAdmin("settings.fields.email"),
                  value: contact?.email ?? "",
                  dir: "ltr",
                },
                {
                  name: "phone",
                  label: tAdmin("settings.fields.phone"),
                  value: contact?.phone ?? "",
                  dir: "ltr",
                },
                {
                  name: "whatsapp",
                  label: tAdmin("settings.fields.whatsapp"),
                  value: contact?.whatsapp ?? "",
                  dir: "ltr",
                },
                {
                  name: "instagram",
                  label: tAdmin("settings.fields.instagram"),
                  value: contact?.instagram ?? "",
                  dir: "ltr",
                },
                {
                  name: "facebook",
                  label: tAdmin("settings.fields.facebook"),
                  value: contact?.facebook ?? "",
                  dir: "ltr",
                },
                {
                  name: "linkedin",
                  label: tAdmin("settings.fields.linkedin"),
                  value: contact?.linkedin ?? "",
                  dir: "ltr",
                },
                {
                  name: "behance",
                  label: tAdmin("settings.fields.behance"),
                  value: contact?.behance ?? "",
                  dir: "ltr",
                },
                {
                  name: "tiktok",
                  label: tAdmin("settings.fields.tiktok"),
                  value: contact?.tiktok ?? "",
                  dir: "ltr",
                },
                {
                  name: "youtube",
                  label: tAdmin("settings.fields.youtube"),
                  value: contact?.youtube ?? "",
                  dir: "ltr",
                },
              ]}
              onSave={saveContactInline}
              render={(
                <div className="foot-socs">
              {!hasSocialSettings ? (
                <>
                  <a href="#" aria-label={t("social.instagram")}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                    </svg>
                  </a>
                  <a href="#" aria-label={t("social.linkedin")}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" />
                    </svg>
                  </a>
                  <a href="#" aria-label={t("social.x")}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.2 2H21l-6.5 7.4L22 22h-6.2l-4.8-6.3L5.5 22H2.7l7-8L2 2h6.3l4.4 5.8L18.2 2zm-1 18h1.5L7.5 3.6H5.9L17.2 20z" />
                    </svg>
                  </a>
                  <a href="#" aria-label={t("social.dribbble")}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M5 7c4 4 9 6 14 5M9 3c4 5 6 11 5 18M21 12c-7-2-12 0-15 4" />
                    </svg>
                  </a>
                </>
              ) : (
                <>
                  {contact.instagram && (
                    <a href={contact.instagram} target="_blank" rel="noopener noreferrer" aria-label={t("social.instagram")}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                      </svg>
                    </a>
                  )}
                  {contact.facebook && (
                    <a href={contact.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                      </svg>
                    </a>
                  )}
                  {contact.linkedin && (
                    <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label={t("social.linkedin")}>
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" />
                      </svg>
                    </a>
                  )}
                  {contact.behance && (
                    <a href={contact.behance} target="_blank" rel="noopener noreferrer" aria-label="Behance">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M22 17.5c0 1.93-1.57 3.5-3.5 3.5H5.5C3.57 21 2 19.43 2 17.5V6.5C2 4.57 3.57 3 5.5 3h13c1.93 0 3.5 1.57 3.5 3.5v11zM11.66 12.63c.27-.47.4-1.04.4-1.72 0-1.28-.68-1.95-2.04-2.02h-4.3v7.35h4.15c1.47 0 2.22-.72 2.22-2.17 0-.58-.14-1.07-.43-1.44zm-3.32-2.31h1.56c.45 0 .7.18.7.55 0 .36-.25.55-.7.55H8.34v-1.1zm1.75 3.54H8.34v-1.33h1.75c.49 0 .76.19.76.59 0 .42-.27.74-.76.74zm7.64-2.92h-3.41c.08-.66.52-1.08 1.25-1.08.68 0 1.07.33 1.15.86h1.01c-.1-.98-.86-1.73-2.16-1.73-1.42 0-2.31 1.01-2.31 2.49s.89 2.53 2.37 2.53c1.37 0 2.18-.8 2.23-1.92h-1.02c-.08.57-.49.92-1.21.92-.77 0-1.26-.48-1.29-1.2H17.8l-.09-.27zm-2.96-.65h2.02c-.06.39-.34.65-.92.65-.58 0-.97-.24-1.1-.65zM14.6 7.42h2.57v.75H14.6v-.75z" />
                      </svg>
                    </a>
                  )}
                  {contact.tiktok && (
                    <a href={contact.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23a7.22 7.22 0 0 0 3.97 2.5v3.9c-.83-.09-1.65-.35-2.42-.71-.85-.41-1.6-1.01-2.19-1.75v5.89a7.06 7.06 0 0 1-2.28 5.17c-1.44 1.3-3.37 2.01-5.32 1.95a7.07 7.07 0 0 1-5.11-2.39c-1.29-1.46-1.99-3.4-1.91-5.35a7.07 7.07 0 0 1 2.39-5.12c1.47-1.28 3.42-1.97 5.38-1.89.01 1.41-.01 2.82.01 4.23a2.83 2.83 0 0 0-2.21 2.76c.03.77.38 1.49.96 1.99a2.84 2.84 0 0 0 3.86-.06c.6-.53.93-1.29.9-2.09V0z" />
                      </svg>
                    </a>
                  )}
                  {contact.youtube && (
                    <a href={contact.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25a29 29 0 0 0-.46-5.33z" />
                        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" />
                      </svg>
                    </a>
                  )}
                </>
              )}
                </div>
              )}
            />
          </div>
          <div className="foot-col">
            <h4>{t("columns.studio")}</h4>
            <ul>
              <li><Link href="/about">{t("links.about")}</Link></li>
              <li><Link href="/portfolio">{t("links.ourWork")}</Link></li>
              <li><Link href="/process">{t("links.process")}</Link></li>
              <li><Link href="/testimonials">{t("links.testimonials")}</Link></li>
              <li><Link href="/blog">{t("links.blog")}</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>{t("columns.services")}</h4>
            <ul>
              <li><Link href="/services">{t("links.appDesign")}</Link></li>
              <li><Link href="/services">{t("links.webDesign")}</Link></li>
              <li><Link href="/services">{t("links.socialMedia")}</Link></li>
              <li><Link href="/services">{t("links.branding")}</Link></li>
              <li><Link href="/services">{t("links.strategy")}</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>{t("columns.company")}</h4>
            <ul>
              <li><Link href="/contact">{t("links.bookCall")}</Link></li>
              <li><Link href="/pricing">{t("links.pricing")}</Link></li>
              <li><Link href="/faq">{t("links.faq")}</Link></li>
              <li><Link href="/privacy">{t("links.privacy")}</Link></li>
              <li><Link href="/terms">{t("links.terms")}</Link></li>
            </ul>
          </div>
        </div>
        <div className="foot-bot">
          <span>{t("copyright")}</span>
          <span className="foot-credit">
            {t("developedBy")} <b>MoNaser</b>
          </span>
          <span>
            <Link href="/privacy">{t("links.privacy")}</Link> ·{" "}
            <Link href="/terms">{t("links.terms")}</Link> ·{" "}
            <Link href="/cookies">{t("links.cookies")}</Link> ·{" "}
            <Link href="/admin/login">{t("staffLogin")}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
