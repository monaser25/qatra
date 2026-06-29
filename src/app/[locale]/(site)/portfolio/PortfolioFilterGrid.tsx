"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

export type PortfolioProjectCard = {
  href: string;
  className: string;
  cats: string[];
  title: string;
  category: string;
  tags: string[];
  coverUrl?: string | null;
  coverAlt?: string | null;
};

type FallbackProjectCard = {
  href: string;
  className: string;
  cats: string[];
  content: ReactNode;
};

export default function PortfolioFilterGrid({
  projects,
}: {
  projects?: PortfolioProjectCard[];
}) {
  const [activeFilter, setActiveFilter] = useState("all");
  const t = useTranslations("PortfolioGrid");

  const filters = [
    { id: "all", label: t("filters.all") },
    { id: "branding", label: t("filters.branding") },
    { id: "web", label: t("filters.web") },
    { id: "mobile", label: t("filters.mobile") },
    { id: "uiux", label: t("filters.uiux") },
    { id: "social", label: t("filters.social") },
    { id: "strategy", label: t("filters.strategy") },
    { id: "graphic", label: t("filters.graphic") },
  ];

  const fallbackProjects: FallbackProjectCard[] = [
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
            <span className="pt">{t("projects.miso.title")}</span>
            <span className="ct">{t("projects.miso.category")}</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">{t("projects.miso.tags.branding")}</span>
              <span className="tag">{t("projects.miso.tags.social")}</span>
            </div>
            <h3>
              {t("projects.miso.title")}{" "}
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
            <span className="pt">{t("projects.haven.title")}</span>
            <span className="ct">{t("projects.haven.category")}</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">{t("projects.haven.tags.branding")}</span>
              <span className="tag">{t("projects.haven.tags.strategy")}</span>
              <span className="tag">{t("projects.haven.tags.social")}</span>
            </div>
            <h3>
              {t("projects.haven.title")}{" "}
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
            <span className="pt">{t("projects.signal.title")}</span>
            <span className="ct">{t("projects.signal.category")}</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">{t("projects.signal.tags.appDesign")}</span>
              <span className="tag">{t("projects.signal.tags.webDesign")}</span>
              <span className="tag">{t("projects.signal.tags.branding")}</span>
            </div>
            <h3>
              {t("projects.signal.title")}{" "}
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
            <span className="pt">{t("projects.slot1.title")}</span>
            <span className="ct">{t("projects.slot1.category")}</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">{t("projects.slot1.tags.web")}</span>
              <span className="tag">{t("projects.slot1.tags.uiux")}</span>
            </div>
            <h3>
              {t("projects.slot1.add")}{" "}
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
            <span className="pt">{t("projects.slot2.title")}</span>
            <span className="ct">{t("projects.slot2.category")}</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">{t("projects.slot2.tags.mobile")}</span>
              <span className="tag">{t("projects.slot2.tags.uiux")}</span>
            </div>
            <h3>
              {t("projects.slot2.add")}{" "}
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
            <span className="pt">{t("projects.slot3.title")}</span>
            <span className="ct">{t("projects.slot3.category")}</span>
          </div>
          <div className="pf-overlay">
            <div className="tags">
              <span className="tag">{t("projects.slot3.tags.graphic")}</span>
              <span className="tag">{t("projects.slot3.tags.branding")}</span>
            </div>
            <h3>
              {t("projects.slot3.add")}{" "}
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

  const displayProjects = projects?.length ? projects : fallbackProjects;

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
        {displayProjects.map((p, i) => {
          const isHidden = activeFilter !== "all" && !p.cats.includes(activeFilter);
          return (
            <Link
              key={i}
              href={p.href}
              className={`${p.className}${isHidden ? " hide" : ""}`}
              data-cats={p.cats.join(" ")}
            >
              {"content" in p ? p.content : <DbProjectCard project={p} />}
            </Link>
          );
        })}
      </div>
    </>
  );
}

function DbProjectCard({ project }: { project: PortfolioProjectCard }) {
  const aspectRatio = project.className.includes("c-full")
    ? "21/9"
    : project.className.includes("c-wide")
      ? "16/10"
      : project.className.includes("c-sq")
        ? "1/1"
        : "4/3";
  const isDark = project.className.includes("c-full");

  return (
    <>
      <div className="pf-media">
        {project.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.coverUrl}
            alt={project.coverAlt ?? project.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", aspectRatio, display: "block" }}
            loading="lazy"
          />
        ) : (
          <div className={`ph${isDark ? " dark-ph" : ""}`} style={{ aspectRatio }}>
            <div className="ph-label">
              <b>{project.title}</b>
            </div>
          </div>
        )}
      </div>
      <div className="pf-rest">
        <span className="pt">{project.title}</span>
        <span className="ct">{project.category}</span>
      </div>
      <div className="pf-overlay">
        <div className="tags">
          {project.tags.map((tag) => (
            <span className="tag" key={tag}>{tag}</span>
          ))}
        </div>
        <h3>
          {project.title}{" "}
          <span className="arr">
            <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M7 17L17 7M17 7H8M17 7v9" />
            </svg>
          </span>
        </h3>
      </div>
    </>
  );
}
