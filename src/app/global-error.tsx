"use client";

// global-error renders outside the App Router context, where next/link is
// unreliable; plain <a> gives a full reload that reliably escapes the crashed
// state, so the next/link lint rule does not apply here.
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
});

// global-error replaces the root layout when an error is thrown in the root or
// locale layout (before <html> is established), so it must render its own
// document shell. It can't be locale-aware (the locale layout may be what
// failed), so it falls back to English/LTR and links to /en with a hard <a>
// for a full reload that escapes the crashed client state. Locale-scoped
// errors are handled by [locale]/error.tsx.
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" dir="ltr">
      <body className={plusJakartaSans.className}>
        <div className="err-page">
          <div>
            <div className="code">
              5<span className="or">0</span>0
            </div>
            <h1>Something went wrong on our end.</h1>
            <p>
              We hit an unexpected error. Our team has been notified — please try
              again in a moment, or head back home.
            </p>
            <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
              <a href="/en" className="btn btn-primary btn-arrow">
                Back to Home{" "}
                <span className="circ">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M7 17L17 7M17 7H8M17 7v9" />
                  </svg>
                </span>
              </a>
              <a href="/en/contact" className="btn btn-ghost">
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
