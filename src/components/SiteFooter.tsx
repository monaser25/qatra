import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

export function SiteFooter() {
  const t = useTranslations("Footer");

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
            <div className="foot-socs">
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
            </div>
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
            <Link href="/cookies">{t("links.cookies")}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
