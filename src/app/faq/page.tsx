import type { Metadata } from "next";
import Link from "next/link";
import { FaqAccordion } from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions | Sanad Production",
  description: "Answers about timelines, pricing, revisions, deliverables, hosting and support at Sanad Production.",
  alternates: {
    canonical: "https://sanadproduction.com/faq",
  },
};

export default function FaqPage() {
  const faqs = [
    {
      q: "How long does a typical project take?",
      a: "It depends on scope. A focused brand or landing page runs 3–4 weeks; a full brand + website is typically 6–10 weeks. We'll give you a clear timeline with milestones before we start."
    },
    {
      q: "How much do you charge?",
      a: (
        <>
          Our plans start at $2.4k for a Starter package and scale from there. Most projects land in the Growth tier. See our <Link href="/pricing" style={{ color: "var(--orange-d)", fontWeight: 700 }}>pricing page</Link> or request a custom quote.
        </>
      )
    },
    {
      q: "How many revisions are included?",
      a: "Every project includes structured feedback rounds at each milestone — usually two per stage. We focus on getting direction right early, so we rarely need more. Additional rounds can be added if needed."
    },
    {
      q: "What do I actually receive at the end?",
      a: "Organized, production-ready files plus a brand guidelines document where relevant. For websites and apps, you get the live build and full handoff. You own everything we create for you."
    },
    {
      q: "Do I need to provide content and copy?",
      a: "You can — but you don't have to. Copywriting and content direction are part of most engagements. If you have existing material, we'll refine and build on it."
    },
    {
      q: "Do you handle hosting and maintenance?",
      a: "We can set up reliable hosting with a CDN and hand you the keys, or manage it for you under a support retainer. Either way, we'll recommend the right setup for your needs."
    },
    {
      q: "What support do you offer after launch?",
      a: "Every project includes a post-launch support window. Beyond that, our Scale retainer keeps us embedded with your team for ongoing design, content and optimization."
    },
    {
      q: "Do you work with international clients?",
      a: "Yes — we're remote-first and have worked with clients across 14 countries. We support both English and Arabic, and we'll align on a schedule that works across time zones."
    },
    {
      q: "How do we get started?",
      a: "Book a free 30-minute call. We'll talk through your goals and, if it's a fit, send a proposal within a couple of days. Simple as that."
    }
  ];

  return (
    <main>
      <header className="page-hero" data-screen-label="FAQ Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>FAQ</span>
          </div>
          <span className="eyebrow">Questions, answered</span>
          <h1>Frequently asked <span className="it or">questions</span></h1>
          <p>Everything you might want to know before reaching out. Still curious? Just book a call.</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          <FaqAccordion items={faqs} />
        </div>
      </section>

      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "22ch", margin: "0 auto 18px" }}>Still have a question?</h2>
            <p style={{ color: "rgba(255,255,255,.75)", maxWidth: "40ch", margin: "0 auto 30px" }}>We&apos;re happy to help. Book a call or send us a message.</p>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "0 auto" }}>
              Book a Call <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
