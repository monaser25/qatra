import { Metadata } from "next";
import Link from "next/link";
import PortfolioFilterGrid from "./PortfolioFilterGrid";

export const metadata: Metadata = {
  title: "Our Work — Portfolio | Sanad Production",
  description: "Explore Sanad Production's portfolio of branding, web, app, social and marketing projects across industries.",
  alternates: {
    canonical: "https://sanadproduction.com/portfolio",
  },
};

export default function PortfolioPage() {
  return (
    <>
      <header className="page-hero" data-screen-label="Portfolio Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>Work</span>
          </div>
          <span className="eyebrow">Selected work</span>
          <h1>
            Brands we&apos;ve <span className="it or">shaped</span>
          </h1>
          <p>A filterable look at recent identity, product, social and growth work. Click any project to open the full case study.</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          <PortfolioFilterGrid />

          <div className="pf-cta reveal">
            <Link href="/contact" className="btn btn-primary btn-arrow">
              Start Your Project{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
