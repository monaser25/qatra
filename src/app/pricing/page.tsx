import Link from "next/link";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — Plans & Packages | Sanad Production",
  description: "Starter, Growth and Scale plans — plus custom quotes. Transparent pricing for premium creative work.",
  alternates: {
    canonical: "https://sanadproduction.com/pricing",
  },
};

export default function PricingPage() {
  const faqItems = [
    {
      q: "What's not included in these prices?",
      a: "Third-party costs like premium fonts, stock imagery, paid ad spend and hosting are billed at cost and always agreed upfront — no surprises.",
    },
    {
      q: "Do you offer payment plans?",
      a: "Yes. Project work is typically split 50% to start and 50% on delivery. Retainers like Scale are billed monthly.",
    },
    {
      q: "Can I upgrade later?",
      a: "Always. Many clients start with Starter or Growth and move into a Scale retainer once they see the impact.",
    },
  ];

  return (
    <>
      <header className="page-hero" data-screen-label="Pricing Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>Pricing</span>
          </div>
          <span className="eyebrow">Pricing</span>
          <h1>
            Plans that scale <span className="it or">with you</span>
          </h1>
          <p>Clear starting points for every stage. Need something tailored? Every plan can be customized — just ask.</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          <div className="price-grid">
            <div className="price-card reveal d1">
              <h3>Starter</h3>
              <p className="desc">For founders who need a sharp brand foundation, fast.</p>
              <div className="price-amt">
                <span className="v">$2.4k</span>
                <span className="per">/ project</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Logo &amp; brand mark
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Core color &amp; type system
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  1-page website
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Social profile setup
                </li>
                <li className="off">
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Ongoing social management
                </li>
                <li className="off">
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Dedicated strategist
                </li>
              </ul>
              <Link href="/contact" className="btn btn-ghost">
                Get Started
              </Link>
            </div>

            <div className="price-card pop reveal d2">
              <span className="price-badge">Most Popular</span>
              <h3>Growth</h3>
              <p className="desc">A full brand + digital presence built to convert.</p>
              <div className="price-amt">
                <span className="v">$6.8k</span>
                <span className="per">/ project</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Everything in Starter
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Multi-page website or app UI
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Full brand guidelines
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  3 months social management
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Launch campaign assets
                </li>
                <li className="off">
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Dedicated strategist
                </li>
              </ul>
              <Link href="/contact" className="btn btn-primary">
                Get Started
              </Link>
            </div>

            <div className="price-card reveal d3">
              <h3>Scale</h3>
              <p className="desc">An embedded creative partner for established brands.</p>
              <div className="price-amt">
                <span className="v">$12k</span>
                <span className="per">/ month</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Everything in Growth
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Dedicated design + strategy team
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Always-on content engine
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Quarterly growth roadmaps
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Priority turnaround
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Dedicated strategist
                </li>
              </ul>
              <Link href="/contact" className="btn btn-ghost">
                Get Started
              </Link>
            </div>
          </div>
          <p className="price-note reveal">
            Every project is unique. <Link href="/contact">Request a custom quote &rarr;</Link> and we&apos;ll tailor a plan to your goals and budget.
          </p>
        </div>
      </section>

      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">Good to know</span>
            <h2>
              Pricing <span className="it or">questions</span>
            </h2>
          </div>
          <FaqAccordion items={faqItems} />
          <p className="price-note reveal">
            See more in our <Link href="/faq">full FAQ &rarr;</Link>
          </p>
        </div>
      </section>
    </>
  );
}
