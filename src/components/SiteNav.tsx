"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function SiteNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isArabic, setIsArabic] = useState(false);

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

  const toggleLang = () => setIsArabic(!isArabic);

  return (
    <>
      <header className={`nav ${scrolled ? "scrolled" : ""}`} id="nav">
        <div className="wrap nav-inner">
          <Link href="/" className="logo">
            <span className="mark">S</span>
            <span>
              Sanad Production<small>Creative Agency</small>
            </span>
          </Link>
          <nav>
            <ul className="nav-links">
              <li>
                <Link href="/services" className={pathname === "/services" ? "active" : ""}>
                  Services
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className={pathname === "/portfolio" ? "active" : ""}>
                  Work
                </Link>
              </li>
              <li>
                <Link href="/about" className={pathname === "/about" ? "active" : ""}>
                  About
                </Link>
              </li>
              <li>
                <Link href="/process" className={pathname === "/process" ? "active" : ""}>
                  Process
                </Link>
              </li>
              <li>
                <Link href="/pricing" className={pathname === "/pricing" ? "active" : ""}>
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/blog" className={pathname === "/blog" ? "active" : ""}>
                  Blog
                </Link>
              </li>
            </ul>
          </nav>
          <div className="nav-cta">
            <button
              className="lang"
              id="langBtn"
              aria-label="Switch language"
              title={isArabic ? "التبديل إلى الإنجليزية (RTL demo)" : "Switch to Arabic"}
              onClick={toggleLang}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" />
              </svg>
              <span id="langLabel">{isArabic ? "AR" : "EN"}</span>
            </button>
            <Link href="/contact" className="btn btn-primary btn-sm">
              Book a Call
            </Link>
            <button
              className={`burger ${drawerOpen ? "open" : ""}`}
              id="burger"
              aria-label="Menu"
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
        <Link href="/services" onClick={closeDrawer}>Services</Link>
        <Link href="/portfolio" onClick={closeDrawer}>Work</Link>
        <Link href="/about" onClick={closeDrawer}>About</Link>
        <Link href="/process" onClick={closeDrawer}>Process</Link>
        <Link href="/pricing" onClick={closeDrawer}>Pricing</Link>
        <Link href="/blog" onClick={closeDrawer}>Blog</Link>
        <Link href="/faq" onClick={closeDrawer}>FAQ</Link>
        <Link href="/contact" onClick={closeDrawer}>Contact</Link>
        <Link href="/contact" className="btn btn-primary" onClick={closeDrawer}>
          Book a Call
        </Link>
      </div>
    </>
  );
}
