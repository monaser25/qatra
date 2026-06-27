"use client";

import type { FormEvent } from "react";
import { useState } from "react";

const filters = [
  "All",
  "Web Design",
  "App Design",
  "Branding",
  "Social Media",
  "Marketing",
  "UI/UX",
  "Case Studies",
  "Business Growth",
];

export function BlogToolbar() {
  const [activeFilter, setActiveFilter] = useState("All");

  return (
    <div className="blog-toolbar reveal">
      <div className="filters" id="blogFilter">
        {filters.map((filter) => (
          <button
            className={`filter-btn${activeFilter === filter ? " active" : ""}`}
            key={filter}
            onClick={() => setActiveFilter(filter)}
            type="button"
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4-4" />
        </svg>
        <input type="search" placeholder="Search articles…" />
      </div>
    </div>
  );
}

export function NewsletterSignup() {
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
        {subscribed ? "Subscribed ✓" : "Subscribe"}
      </button>
    </form>
  );
}
