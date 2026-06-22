"use client";

import { useState } from "react";
import Link from "next/link";

export default function PortfolioFilterGrid() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filters = [
    { id: "all", label: "All Work" },
    { id: "branding", label: "Branding" },
    { id: "web", label: "Web" },
    { id: "mobile", label: "Mobile" },
    { id: "uiux", label: "UI/UX" },
    { id: "social", label: "Social Media" },
    { id: "strategy", label: "Marketing Strategy" },
    { id: "graphic", label: "Graphic Design" },
  ];

  const projects = [
    {
      href: "/work/miso",
      className: "pf-card c-sq reveal d1",
      cats: ["branding", "social", "graphic"],
      content: (
        <>
          <div className="pf-media">
            <div className="ph" style={{ aspectRatio: "1/1" }}>
              <div className="ph-label">
                <b>Miso &amp; Morning</b>1:1 square brand grid<br />drop 1080 × 1080px
              </div>
            </div>
          </div>
          <div className="pf-rest">
            <span className="pt">Miso &amp; Morning</span>
            <span className="ct">All-Day Café · Branding</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">Branding</span>
              <span className="tag">Social Media</span>
            </div>
            <h3>
              Miso &amp; Morning{" "}
              <span className="arr">
                <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </h3>
          </div>
        </>
      ),
    },
    {
      href: "/work/haven",
      className: "pf-card c-wide reveal d2",
      cats: ["branding", "strategy", "social"],
      content: (
        <>
          <div className="pf-media">
            <div className="ph" style={{ aspectRatio: "16/10" }}>
              <div className="ph-label">
                <b>Haven &amp; Hill</b>wide brand-board image<br />drop 1600 × 1000px
              </div>
            </div>
          </div>
          <div className="pf-rest">
            <span className="pt">Haven &amp; Hill</span>
            <span className="ct">Real Estate · Strategy</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">Branding</span>
              <span className="tag">Marketing Strategy</span>
              <span className="tag">Social</span>
            </div>
            <h3>
              Haven &amp; Hill{" "}
              <span className="arr">
                <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </h3>
          </div>
        </>
      ),
    },
    {
      href: "/work/signal",
      className: "pf-card c-full reveal d1",
      cats: ["web", "mobile", "uiux", "branding"],
      content: (
        <>
          <div className="pf-media">
            <div className="ph dark-ph" style={{ aspectRatio: "21/9" }}>
              <div className="ph-label">
                <b>Signal Vault</b>dark dashboard UI — wide<br />drop 2100 × 900px
              </div>
            </div>
          </div>
          <div className="pf-rest">
            <span className="pt">Signal Vault</span>
            <span className="ct">Cybersecurity SaaS · App + Web</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">App Design</span>
              <span className="tag">Web Design</span>
              <span className="tag">Branding</span>
            </div>
            <h3>
              Signal Vault{" "}
              <span className="arr">
                <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </h3>
          </div>
        </>
      ),
    },
    {
      href: "/contact",
      className: "pf-card c-third reveal d1",
      cats: ["web", "uiux"],
      content: (
        <>
          <div className="pf-media">
            <div className="ph" style={{ aspectRatio: "4/3" }}>
              <div className="ph-label">
                <b>Project Slot</b>Web / UI-UX<br />drop 1200 × 900px
              </div>
            </div>
          </div>
          <div className="pf-rest">
            <span className="pt">Your Project</span>
            <span className="ct">Web · UI/UX</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">Web</span>
              <span className="tag">UI/UX</span>
            </div>
            <h3>
              Add Project{" "}
              <span className="arr">
                <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </h3>
          </div>
        </>
      ),
    },
    {
      href: "/contact",
      className: "pf-card c-third reveal d2",
      cats: ["mobile", "uiux"],
      content: (
        <>
          <div className="pf-media">
            <div className="ph" style={{ aspectRatio: "4/3" }}>
              <div className="ph-label">
                <b>Project Slot</b>Mobile App<br />drop 1200 × 900px
              </div>
            </div>
          </div>
          <div className="pf-rest">
            <span className="pt">Your Project</span>
            <span className="ct">Mobile · App</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">Mobile</span>
              <span className="tag">UI/UX</span>
            </div>
            <h3>
              Add Project{" "}
              <span className="arr">
                <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </h3>
          </div>
        </>
      ),
    },
    {
      href: "/contact",
      className: "pf-card c-third reveal d3",
      cats: ["graphic", "branding"],
      content: (
        <>
          <div className="pf-media">
            <div className="ph" style={{ aspectRatio: "4/3" }}>
              <div className="ph-label">
                <b>Project Slot</b>Graphic / Brand<br />drop 1200 × 900px
              </div>
            </div>
          </div>
          <div className="pf-rest">
            <span className="pt">Your Project</span>
            <span className="ct">Graphic Design</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">Graphic Design</span>
              <span className="tag">Branding</span>
            </div>
            <h3>
              Add Project{" "}
              <span className="arr">
                <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </h3>
          </div>
        </>
      ),
    },
  ];

  return (
    <>
      <div className="filters reveal" id="filterBar">
        {filters.map((f) => (
          <button
            key={f.id}
            className={`filter-btn ${activeFilter === f.id ? "active" : ""}`}
            data-filter={f.id}
            onClick={() => setActiveFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="pf-grid" id="pfGrid">
        {projects.map((p, i) => {
          const isHidden = activeFilter !== "all" && !p.cats.includes(activeFilter);
          return (
            <Link
              key={i}
              href={p.href}
              className={`${p.className}${isHidden ? " hide" : ""}`}
              data-cats={p.cats.join(" ")}
            >
              {p.content}
            </Link>
          );
        })}
      </div>
    </>
  );
}
