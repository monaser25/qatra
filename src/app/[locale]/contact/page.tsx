import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Metadata } from "next";
import { FullContactForm } from "@/components/FullContactForm";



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
  const t = await getTranslations("Contact");

  return (
    <section className="contact" style={{ padding: "160px 0 100px" }} data-screen-label="Contact">
      <div className="wrap contact-grid">
        <div className="contact-copy reveal">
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
                  <a href="mailto:hello@sanadproduction.com">hello@sanadproduction.com</a>
                </b>
                <span>{t("info.email.label")}</span>
              </div>
            </div>
            <div className="ci">
              <span className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3.1-8.7A2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
                </svg>
              </span>
              <div>
                <b>{t("info.phone.value")}</b>
                <span>{t("info.phone.label")}</span>
              </div>
            </div>
            <div className="ci">
              <span className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <div>
                <b>{t("info.hq.title")}</b>
                <span>{t("info.hq.label")}</span>
              </div>
            </div>
          </div>
          <div className="contact-chips">
            <a href="https://wa.me/14155550148" className="cc-chip wa">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M.1 24l1.7-6.2A11.9 11.9 0 1112 24a11.8 11.8 0 01-5.7-1.5L.1 24zM6.6 20l.4.2a9.9 9.9 0 005 1.4 9.9 9.9 0 10-9.9-9.9 9.9 9.9 0 001.5 5.2l.3.4-1 3.6 3.6-.9zm11.4-5.5c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.2-.6.8-.8 1-.3.2-.5 0a8 8 0 01-2.4-1.5 9 9 0 01-1.6-2c-.2-.3 0-.4.1-.6l.4-.4.3-.5a.5.5 0 000-.5l-.8-1.9c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1A4.9 4.9 0 009 12.3a11 11 0 004.2 3.7c2 .9 2 .6 2.4.5a2.5 2.5 0 001.6-1.1 2 2 0 00.2-1.1c-.1-.2-.3-.2-.5-.3z" />
              </svg>{" "}
              {t("chips.whatsapp")}
            </a>
            <a href="mailto:hello@sanadproduction.com" className="cc-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M22 6l-10 7L2 6" />
              </svg>{" "}
              {t("chips.email")}
            </a>
            <a href="#" className="cc-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>{" "}
              {t("chips.instagram")}
            </a>
          </div>
        </div>
        <FullContactForm />
      </div>
    </section>
  );
}
