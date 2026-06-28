import type { Metadata } from "next";
import Link from "next/link";

import { SolidNavFlag } from "@/components/SolidNavFlag";

export const metadata: Metadata = {
  title: "Privacy Policy | Sanad Production",
  description: "How Sanad Production collects, uses and protects your personal data.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "https://sanadproduction.com/privacy",
  },
};

const emailLink = (
  <a href="mailto:privacy@sanadproduction.com" style={{ color: "var(--orange-d)", fontWeight: 700 }}>
    privacy@sanadproduction.com
  </a>
);

export default function PrivacyPage() {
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
            <span>Privacy Policy</span>
          </div>
          <h1>Privacy Policy</h1>
        </div>
      </header>

      <section className="pad-sm bg-white">
        <div className="wrap-sm legal">
          <p className="updated">Last updated: June 2026</p>
          <p>Sanad Production (&quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains what data we collect, why, and your rights over it. By using our website you agree to the practices described here.</p>
          <h2>1. Information we collect</h2>
          <p>We collect information you provide directly — such as your name, email, phone, company and project details when you submit our contact form — and technical data collected automatically, such as your IP address, browser type, and pages visited.</p>
          <ul>
            <li><strong>Contact data:</strong> name, email, phone, company.</li>
            <li><strong>Project data:</strong> service interest, budget, timeline, descriptions and any files you upload.</li>
            <li><strong>Usage data:</strong> analytics, referral source and UTM parameters.</li>
          </ul>
          <h2>2. How we use your information</h2>
          <p>We use your information to respond to enquiries, deliver our services, improve our website, and — only where you&apos;ve consented — send occasional updates. We do not sell your personal data.</p>
          <h2>3. Cookies and tracking</h2>
          <p>We use cookies and similar technologies for analytics and performance. Tracking only activates after you accept via our cookie banner. See our <Link href="/cookies" style={{ color: "var(--orange-d)", fontWeight: 700 }}>Cookie Policy</Link> for details.</p>
          <h2>4. Data retention</h2>
          <p>We keep personal data only as long as necessary for the purposes described, or as required by law. You can request deletion at any time.</p>
          <h2>5. Your rights</h2>
          <p>Depending on your location, you may have the right to access, correct, export or delete your personal data, and to withdraw consent. To exercise these rights, contact us at {emailLink}.</p>
          <h2>6. Security</h2>
          <p>We use industry-standard measures — encryption in transit, access controls and secure file handling — to protect your data. No method is 100% secure, but we take protection seriously.</p>
          <h2>7. International users (GDPR)</h2>
          <p>If you&apos;re in the EU/EEA, we process your data on the lawful bases of consent and legitimate interest, and honor all applicable GDPR rights.</p>
          <h2>8. Contact</h2>
          <p>Questions about this policy? Email {emailLink}.</p>
        </div>
      </section>
    </>
  );
}
