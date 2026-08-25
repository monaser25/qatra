"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import DashboardNavLink from "./DashboardNavLink";

/** Which optional sections have published content, computed once in the site layout. */
export type NavSections = Readonly<{ blog: boolean; pricing: boolean; stories: boolean }>;

export function SiteNav({ sections }: { sections: NavSections }) {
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

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
  }, [drawerOpen]);

  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.innerWidth > 1024) {
        setDrawerOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    window.addEventListener("resize", closeOnDesktop);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("resize", closeOnDesktop);
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, []);

  const toggleDrawer = () => setDrawerOpen((open) => !open);

  const closeDrawer = () => setDrawerOpen(false);

  const toggleLang = () => {
    router.replace(pathname, { locale: targetLocale });
    closeDrawer();
  };

  return (
    <>
      <header className={`nav ${scrolled ? "scrolled" : ""}`} id="nav">
        <div className="wrap nav-inner">
          <Link href="/" className="logo">
            <BrandLogo />
          </Link>
          <nav>
            <ul className="nav-links">
              {/* The logo is the only other way home, and the mobile drawer does
                  not contain it - so without this link there is no route back to
                  the homepage from an open drawer at all. */}
              <li>
                <Link href="/" className={pathname === "/" ? "active" : ""}>
                  {t("links.home")}
                </Link>
              </li>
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
              {sections.stories ? (
                <li>
                  <Link href="/stories" className={pathname === "/stories" ? "active" : ""}>
                    {t("links.stories")}
                  </Link>
                </li>
              ) : null}
              {sections.pricing ? (
                <li>
                  <Link href="/pricing" className={pathname === "/pricing" ? "active" : ""}>
                    {t("links.pricing")}
                  </Link>
                </li>
              ) : null}
              {sections.blog ? (
                <li>
                  <Link href="/blog" className={pathname === "/blog" ? "active" : ""}>
                    {t("links.blog")}
                  </Link>
                </li>
              ) : null}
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
              type="button"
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
              aria-expanded={drawerOpen}
              aria-controls="drawer"
              onClick={toggleDrawer}
              type="button"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>
      <div
        className={`drawer ${drawerOpen ? "open" : ""}`}
        id="drawer"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen}
        onClick={closeDrawer}
      >
        <Link href="/" onClick={closeDrawer}>{t("links.home")}</Link>
        <Link href="/services" onClick={closeDrawer}>{t("links.services")}</Link>
        <Link href="/portfolio" onClick={closeDrawer}>{t("links.work")}</Link>
        <Link href="/about" onClick={closeDrawer}>{t("links.about")}</Link>
        <Link href="/process" onClick={closeDrawer}>{t("links.process")}</Link>
        {sections.stories ? <Link href="/stories" onClick={closeDrawer}>{t("links.stories")}</Link> : null}
        {sections.pricing ? <Link href="/pricing" onClick={closeDrawer}>{t("links.pricing")}</Link> : null}
        {sections.blog ? <Link href="/blog" onClick={closeDrawer}>{t("links.blog")}</Link> : null}
        <Link href="/faq" onClick={closeDrawer}>{t("links.faq")}</Link>
        <Link href="/contact" onClick={closeDrawer}>{t("links.contact")}</Link>
        <DashboardNavLink />
        <button
          className="lang drawer-lang"
          aria-label={t("language.switchTo", { language: targetLanguage })}
          title={t("language.switchTo", { language: targetLanguage })}
          onClick={toggleLang}
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" />
          </svg>
          <span>{t(`language.short.${targetLocale}`)}</span>
        </button>
        <Link href="/contact" className="btn btn-primary" onClick={closeDrawer}>
          {t("cta.bookCall")}
        </Link>
      </div>
    </>
  );
}
