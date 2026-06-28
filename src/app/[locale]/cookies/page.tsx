import type { Metadata } from "next";
import Link from "next/link";

import { SolidNavFlag } from "@/components/SolidNavFlag";

export const metadata: Metadata = {
  title: "Cookie Policy | Sanad Production",
  description: "Cookie Policy for Sanad Production.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "https://sanadproduction.com/cookies",
  },
};

const emailLink = (
  <a href="mailto:privacy@sanadproduction.com" style={{ color: "var(--orange-d)", fontWeight: 700 }}>
    privacy@sanadproduction.com
  </a>
);

export default function CookiePolicyPage() {
  return (
    <>
      <SolidNavFlag />
      <header className="page-hero" style={{ padding: "150px 0 70px" }}>
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>Cookie Policy</span>
          </div>
          <h1>Cookie Policy</h1>
        </div>
      </header>

      <section className="pad-sm bg-white">
        <div className="wrap-sm legal">
          <p className="updated">Last updated: June 2026</p>
          <p>This Cookie Policy explains how Sanad Production uses cookies and similar technologies on our website. We only activate non-essential cookies after you accept via our cookie banner.</p>
          <h2>1. What are cookies?</h2>
          <p>Cookies are small text files stored on your device that help websites function and remember your preferences.</p>
          <h2>2. Types of cookies we use</h2>
          <ul>
            <li><strong>Essential:</strong> required for the site to work — these are always on.</li>
            <li><strong>Analytics:</strong> help us understand traffic and improve the site (e.g. Google Analytics 4, Microsoft Clarity). Activated only with consent.</li>
            <li><strong>Marketing:</strong> measure campaign performance and attribution. Activated only with consent.</li>
          </ul>
          <h2>3. Managing your preferences</h2>
          <p>You can accept or decline non-essential cookies via the banner shown on your first visit. You can also clear cookies anytime through your browser settings.</p>
          <h2>4. Consent and tracking</h2>
          <p>Analytics and marketing tools respect your cookie choice and only load after consent is given. Declining will not affect core site functionality.</p>
          <h2>5. Updates</h2>
          <p>We may update this policy as our practices evolve. Questions? Email {emailLink}.</p>
        </div>
      </section>
    </>
  );
}
