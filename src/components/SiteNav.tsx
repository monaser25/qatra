"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import DashboardNavLink from "./DashboardNavLink";

export function SiteNav() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Nav");
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const targetLocale = locale === "ar" ? "en" : "ar";
  const targetLanguage = t(`language.locales.${targetLocale}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30 || document.body.dataset.solidNav === "1");
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleDrawer = () => {
    const o = !drawerOpen;
    setDrawerOpen(o);
    document.body.style.overflow = o ? "hidden" : "";
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    document.body.style.overflow = "";
  };

  const toggleLang = () => {
    router.replace(pathname, { locale: targetLocale });
    closeDrawer();
  };

  return (
    <>
      <header className={`nav ${scrolled ? "scrolled" : ""}`} id="nav">
        <div className="wrap nav-inner">
          <Link href="/" className="logo">
            <span className="mark">S</span>
            <span>
              {t("brandName")}
              <small>{t("brandTagline")}</small>
            </span>
          </Link>
          <nav>
            <ul className="nav-links">
              <li>
                <Link href="/services" className={pathname === "/services" ? "active" : ""}>
                  {t("links.services")}
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className={pathname === "/portfolio" ? "active" : ""}>
                  {t("links.work")}
                </Link>
              </li>
              <li>
                <Link href="/about" className={pathname === "/about" ? "active" : ""}>
                  {t("links.about")}
                </Link>
              </li>
              <li>
                <Link href="/process" className={pathname === "/process" ? "active" : ""}>
                  {t("links.process")}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className={pathname === "/pricing" ? "active" : ""}>
                  {t("links.pricing")}
                </Link>
              </li>
              <li>
                <Link href="/blog" className={pathname === "/blog" ? "active" : ""}>
                  {t("links.blog")}
                </Link>
              </li>
            </ul>
          </nav>
          <div className="nav-cta">
            <DashboardNavLink />
            <button
              className="lang"
              id="langBtn"
              aria-label={t("language.switchTo", { language: targetLanguage })}
              title={t("language.switchTo", { language: targetLanguage })}
              onClick={toggleLang}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" />
              </svg>
              <span id="langLabel">{t(`language.short.${targetLocale}`)}</span>
            </button>
            <Link href="/contact" className="btn btn-primary btn-sm">
              {t("cta.bookCall")}
            </Link>
            <button
              className={`burger ${drawerOpen ? "open" : ""}`}
              id="burger"
              aria-label={t("menu")}
              onClick={toggleDrawer}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>
      <div className={`drawer ${drawerOpen ? "open" : ""}`} id="drawer">
        <Link href="/services" onClick={closeDrawer}>{t("links.services")}</Link>
        <Link href="/portfolio" onClick={closeDrawer}>{t("links.work")}</Link>
        <Link href="/about" onClick={closeDrawer}>{t("links.about")}</Link>
        <Link href="/process" onClick={closeDrawer}>{t("links.process")}</Link>
        <Link href="/pricing" onClick={closeDrawer}>{t("links.pricing")}</Link>
        <Link href="/blog" onClick={closeDrawer}>{t("links.blog")}</Link>
        <Link href="/faq" onClick={closeDrawer}>{t("links.faq")}</Link>
        <Link href="/contact" onClick={closeDrawer}>{t("links.contact")}</Link>
        <div onClick={closeDrawer} style={{ display: 'inline-flex', marginTop: '10px' }}><DashboardNavLink /></div>
        <Link href="/contact" className="btn btn-primary" onClick={closeDrawer}>
          {t("cta.bookCall")}
        </Link>
      </div>
    </>
  );
}
