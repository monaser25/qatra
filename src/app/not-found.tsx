import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "404 — Page Not Found | Sanad Production",
  robots: {
    index: false,
  },
};

export default function NotFound() {
  return (
    <html lang="en">
      <body className={plusJakartaSans.className}>
        <div className="err-page">
          <div>
            <div className="code">
              4<span className="or">0</span>4
            </div>
            <h1>This page wandered off.</h1>
            <p>
              The page you&apos;re looking for doesn&apos;t exist or has moved.
              Let&apos;s get you back to something that does.
            </p>
            <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/en" className="btn btn-primary btn-arrow">
                Back to Home{" "}
                <span className="circ">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M7 17L17 7M17 7H8M17 7v9" />
                  </svg>
                </span>
              </Link>
              <Link href="/en/portfolio" className="btn btn-ghost">
                View Our Work
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
