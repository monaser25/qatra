"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { portfolioFilters, type PortfolioFilter } from "@/lib/public/service-filter";

export type PortfolioProjectCard = {
  href: string;
  className: string;
  cats: PortfolioFilter[];
  title: string;
  category: string;
  tags: string[];
  coverUrl?: string | null;
  coverAlt?: string | null;
};

export default function PortfolioFilterGrid({
  initialFilter = "all",
  projects,
}: {
  initialFilter?: PortfolioFilter | "all";
  projects: PortfolioProjectCard[];
}) {
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter | "all">(initialFilter);
  const t = useTranslations("PortfolioGrid");
  const filters = ["all", ...portfolioFilters] as const;

  if (projects.length === 0) {
    return <div className="content-empty"><p>{t("empty")}</p></div>;
  }

  return (
    <>
      <div className="filters reveal" id="filterBar">
        {filters.map((filter) => (
          <button
            className={`filter-btn ${activeFilter === filter ? "active" : ""}`}
            key={filter}
            onClick={() => setActiveFilter(filter)}
            type="button"
          >
            {t(`filters.${filter}`)}
          </button>
        ))}
      </div>
      <div className="pf-grid" id="pfGrid">
        {projects.map((project) => {
          const isHidden = activeFilter !== "all" && !project.cats.includes(activeFilter);
          return (
            <Link className={`${project.className}${isHidden ? " hide" : ""}`} href={project.href} key={project.href}>
              <ProjectCard project={project} />
            </Link>
          );
        })}
      </div>
    </>
  );
}

function ProjectCard({ project }: { project: PortfolioProjectCard }) {
  const aspectRatio = project.className.includes("c-full")
    ? "21/9"
    : project.className.includes("c-wide")
      ? "16/10"
      : project.className.includes("c-sq")
        ? "1/1"
        : "4/3";
  return (
    <>
      <div className="pf-media">
        {project.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- Project media is served by Supabase Storage.
          <img alt={project.coverAlt ?? project.title} loading="lazy" src={project.coverUrl} style={{ width: "100%", height: "100%", objectFit: "cover", aspectRatio, display: "block" }} />
        ) : (
          <div className="ph" style={{ aspectRatio }}><div className="ph-label"><b>{project.title}</b></div></div>
        )}
      </div>
      <div className="pf-rest"><span className="pt">{project.title}</span><span className="ct">{project.category}</span></div>
      <div className="pf-overlay">
        <div className="tags">{project.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
        <h3>{project.title} <span className="arr"><svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span></h3>
      </div>
    </>
  );
}
