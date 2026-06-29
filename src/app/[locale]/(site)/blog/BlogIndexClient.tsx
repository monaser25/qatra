"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";

export function BlogToolbar() {
  const t = useTranslations("Blog");
  const [activeFilter, setActiveFilter] = useState("All");

  const localizedFilters = [
    { id: "All", label: t("toolbar.filters.all") },
    { id: "Web Design", label: t("toolbar.filters.webDesign") },
    { id: "App Design", label: t("toolbar.filters.appDesign") },
    { id: "Branding", label: t("toolbar.filters.branding") },
    { id: "Social Media", label: t("toolbar.filters.socialMedia") },
    { id: "Marketing", label: t("toolbar.filters.marketing") },
    { id: "UI/UX", label: t("toolbar.filters.uiux") },
    { id: "Case Studies", label: t("toolbar.filters.caseStudies") },
    { id: "Business Growth", label: t("toolbar.filters.businessGrowth") },
  ];

  return (
    <div className="blog-toolbar reveal">
      <div className="filters" id="blogFilter">
        {localizedFilters.map((f) => (
          <button
            className={`filter-btn${activeFilter === f.id ? " active" : ""}`}
            key={f.id}
            onClick={() => setActiveFilter(f.id)}
            type="button"
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4-4" />
        </svg>
        <input type="search" placeholder={t("toolbar.searchPlaceholder")} />
      </div>
    </div>
  );
}

export function NewsletterSignup() {
  const t = useTranslations("Blog");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function submitNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmail("");
    setSubscribed(true);
  }

  return (
    <form className="nz" onSubmit={submitNewsletter}>
      <input
        type="email"
        placeholder="you@brand.com"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <button type="submit" className="btn btn-primary">
        {subscribed ? t("newsletter.subscribed") : t("newsletter.subscribe")}
      </button>
    </form>
  );
}
