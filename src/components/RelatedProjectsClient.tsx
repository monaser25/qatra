"use client";

import { useState } from "react";

import { WorkCarousel, type WorkCarouselProject } from "@/components/WorkCarousel";
import { Link } from "@/i18n/navigation";

export type RelatedProject = WorkCarouselProject & {
  description: string;
};

type Props = {
  carouselLabel: string;
  direction: "ltr" | "rtl";
  heading: string;
  nextLabel: string;
  nextProjectLabel: string;
  previousLabel: string;
  projects: RelatedProject[];
  viewAllLabel: string;
};

export function RelatedProjectsClient({
  carouselLabel,
  direction,
  heading,
  nextLabel,
  nextProjectLabel,
  previousLabel,
  projects,
  viewAllLabel,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProject = projects[activeIndex] ?? projects[0];

  if (!activeProject) return null;

  return (
    <>
      <Link
        className="related-next reveal"
        href={`/work/${activeProject.slug}`}
        style={activeProject.style}
      >
        <ProjectCover className="related-next-media" project={activeProject} />
        <div className="related-next-copy">
          <span className="eyebrow">{nextProjectLabel}</span>
          <h2>{activeProject.title}</h2>
          <p>{activeProject.description}</p>
        </div>
      </Link>

      <div className="related-more">
        {projects.length > 1 ? (
          <WorkCarousel
            ariaLabel={carouselLabel}
            direction={direction}
            heading={heading}
            nextLabel={nextLabel}
            onActiveIndexChange={setActiveIndex}
            previousLabel={previousLabel}
            projects={projects}
          />
        ) : (
          <h2 className="related-more-heading reveal">{heading}</h2>
        )}
        <Link className="related-all reveal" href="/portfolio">
          {viewAllLabel}
          <ArrowIcon />
        </Link>
      </div>
    </>
  );
}

function ProjectCover({ className, project }: { className: string; project: RelatedProject }) {
  return project.cover ? (
    // eslint-disable-next-line @next/next/no-img-element -- Project media is served by Supabase Storage.
    <img
      alt={project.cover.alt}
      className={className}
      height={900}
      loading="lazy"
      src={project.cover.url}
      width={1600}
    />
  ) : (
    <div aria-label={project.title} className={`${className} related-cover-placeholder`} role="img" />
  );
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d="M7 17L17 7M17 7H8M17 7v9" />
    </svg>
  );
}
