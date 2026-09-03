"use client";

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";

import { Link } from "@/i18n/navigation";

export type WorkCarouselProject = {
  id: string;
  slug: string;
  title: string;
  kind: string;
  cover: { alt: string; url: string } | null;
  style: CSSProperties;
};

type Props = {
  ariaLabel: string;
  direction: "ltr" | "rtl";
  heading: string;
  nextLabel: string;
  onActiveIndexChange: (index: number) => void;
  previousLabel: string;
  projects: WorkCarouselProject[];
};

type CarouselElements = {
  root: HTMLDivElement;
  viewport: HTMLDivElement;
  leading: HTMLDivElement;
  middle: HTMLDivElement;
  trailing: HTMLDivElement;
};

type CarouselRefs = {
  root: RefObject<HTMLDivElement | null>;
  viewport: RefObject<HTMLDivElement | null>;
  leading: RefObject<HTMLDivElement | null>;
  middle: RefObject<HTMLDivElement | null>;
  trailing: RefObject<HTMLDivElement | null>;
};

export function WorkCarousel({
  ariaLabel,
  direction,
  heading,
  nextLabel,
  onActiveIndexChange,
  previousLabel,
  projects,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const leading = useRef<HTMLDivElement>(null);
  const middle = useRef<HTMLDivElement>(null);
  const trailing = useRef<HTMLDivElement>(null);
  const refs = useMemo(
    () => ({ root, viewport, leading, middle, trailing }),
    [root, viewport, leading, middle, trailing],
  );
  const copyMode = projects.length >= 3 ? "cloned" : "single";

  useCarouselLoop(refs, projects.length);
  useActiveCarouselProject(refs, projects.length, onActiveIndexChange);

  return (
    <div
      className={`work-carousel reveal${copyMode === "cloned" ? "" : " is-ready is-static"}`}
      ref={root}
    >
      <CarouselHeader
        direction={direction}
        heading={heading}
        copyMode={copyMode}
        nextLabel={nextLabel}
        previousLabel={previousLabel}
        refs={refs}
      />

      <div
        aria-label={ariaLabel}
        className="work-carousel-viewport"
        ref={viewport}
        role="region"
        tabIndex={0}
      >
        <CarouselTrack
          leading={leading}
          copyMode={copyMode}
          middle={middle}
          projects={projects}
          trailing={trailing}
        />
      </div>
    </div>
  );
}

function CarouselHeader({
  direction,
  heading,
  copyMode,
  nextLabel,
  previousLabel,
  refs,
}: Omit<Props, "ariaLabel" | "onActiveIndexChange" | "projects"> & {
  copyMode: "cloned" | "single";
  refs: CarouselRefs;
}) {
  return (
    <div className="work-carousel-header">
      <h2 className="related-more-heading">{heading}</h2>
      {copyMode === "cloned" ? (
        <div className="work-carousel-controls">
          <button
            aria-label={previousLabel}
            className="work-carousel-arrow"
            onClick={() => scrollOneCard(refs, "previous")}
            type="button"
          >
            <ChevronIcon direction={direction === "rtl" ? "right" : "left"} />
          </button>
          <button
            aria-label={nextLabel}
            className="work-carousel-arrow"
            onClick={() => scrollOneCard(refs, "next")}
            type="button"
          >
            <ChevronIcon direction={direction === "rtl" ? "left" : "right"} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function CarouselTrack({
  leading,
  copyMode,
  middle,
  projects,
  trailing,
}: {
  leading: RefObject<HTMLDivElement | null>;
  copyMode: "cloned" | "single";
  middle: RefObject<HTMLDivElement | null>;
  projects: WorkCarouselProject[];
  trailing: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="work-carousel-track">
      {copyMode === "cloned" ? <CarouselCopy cloneKind="leading" projects={projects} ref={leading} /> : null}
      <CarouselCopy cloneKind="middle" projects={projects} ref={middle} />
      {copyMode === "cloned" ? <CarouselCopy cloneKind="trailing" projects={projects} ref={trailing} /> : null}
    </div>
  );
}

function useCarouselLoop(refs: CarouselRefs, projectCount: number) {
  useLayoutEffect(() => startCarouselLoop(refs, projectCount), [projectCount, refs]);
}

function useActiveCarouselProject(
  refs: CarouselRefs,
  projectCount: number,
  onActiveIndexChange: (index: number) => void,
) {
  useLayoutEffect(() => {
    const root = refs.root.current;
    const viewport = refs.viewport.current;
    if (!root || !viewport || !projectCount) return;

    const cards = carouselCards(root);
    if (!cards.length) return;

    let activeIndex: number | undefined;
    let updateFrame: number | undefined;
    const updateActiveProject = () => {
      updateFrame = undefined;
      const direction = getComputedStyle(viewport).direction;
      const cardIndex = closestCardIndex(cards, direction, viewportStartCoordinate(viewport, direction));
      const projectIndex = cardIndex % projectCount;
      if (projectIndex === activeIndex) return;

      activeIndex = projectIndex;
      onActiveIndexChange(projectIndex);
    };
    const scheduleUpdate = () => {
      if (updateFrame !== undefined) return;
      updateFrame = window.requestAnimationFrame(updateActiveProject);
    };

    updateActiveProject();
    viewport.addEventListener("scroll", scheduleUpdate, { passive: true });
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(viewport);

    return () => {
      if (updateFrame !== undefined) window.cancelAnimationFrame(updateFrame);
      viewport.removeEventListener("scroll", scheduleUpdate);
      resizeObserver.disconnect();
    };
  }, [onActiveIndexChange, projectCount, refs]);
}

function startCarouselLoop(refs: CarouselRefs, projectCount: number) {
  if (projectCount < 3) return;
  const elements = carouselElements(refs);
  if (!elements) return;
  const synchronize = loopModeSynchronizer(elements);

  elements.root.classList.add("is-ready");
  synchronize();
  const loopCorrection = createLoopCorrection(elements);
  const removeLoopListener = listenForScrollFinish(elements, loopCorrection.run);
  const resizeObserver = new ResizeObserver(synchronize);
  resizeObserver.observe(elements.viewport);

  return () => {
    loopCorrection.cancel();
    removeLoopListener();
    resizeObserver.disconnect();
  };
}

function loopModeSynchronizer(elements: CarouselElements) {
  let currentMode: "looping" | "static" | undefined;
  return () => {
    const nextMode = copyOverflowsViewport(elements) ? "looping" : "static";
    if (nextMode === currentMode) return;
    applyLoopMode(elements.root, nextMode);
    alignMiddleCopy(elements);
    currentMode = nextMode;
  };
}

function carouselElements(refs: CarouselRefs): CarouselElements | null {
  const root = refs.root.current;
  const viewport = refs.viewport.current;
  const leading = refs.leading.current;
  const middle = refs.middle.current;
  const trailing = refs.trailing.current;
  return root && viewport && leading && middle && trailing
    ? { root, viewport, leading, middle, trailing }
    : null;
}

function copyOverflowsViewport({ middle, viewport }: CarouselElements) {
  return middle.getBoundingClientRect().width > viewport.clientWidth + 1;
}

function applyLoopMode(root: HTMLDivElement, mode: "looping" | "static") {
  root.classList.toggle("is-looping", mode === "looping");
  root.classList.toggle("is-static", mode === "static");
}

function alignMiddleCopy(elements: CarouselElements) {
  const adjustment = offsetFromViewportStart(elements.viewport, elements.middle);
  scrollInstantly(elements.viewport, elements.middle, adjustment);
}

function listenForScrollFinish(elements: CarouselElements, correction: () => void) {
  if ("onscrollend" in window) {
    elements.viewport.addEventListener("scrollend", correction);
    return () => elements.viewport.removeEventListener("scrollend", correction);
  }

  let debounceTimer: number | undefined;
  const scheduleCorrection = () => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(correction, 180);
  };
  elements.viewport.addEventListener("scroll", scheduleCorrection, { passive: true });
  return () => {
    window.clearTimeout(debounceTimer);
    elements.viewport.removeEventListener("scroll", scheduleCorrection);
  };
}

function createLoopCorrection(elements: CarouselElements) {
  let releaseFrame: number | undefined;

  const run = () => {
    if (releaseFrame !== undefined || !elements.root.classList.contains("is-looping")) return;
    const adjustment = loopCorrectionAdjustment(elements);
    if (adjustment === null) return;

    releaseFrame = window.requestAnimationFrame(() => {
      releaseFrame = undefined;
    });
    scrollInstantly(elements.viewport, elements.middle, adjustment);
  };

  const cancel = () => {
    if (releaseFrame !== undefined) window.cancelAnimationFrame(releaseFrame);
  };

  return { cancel, run };
}

function loopCorrectionAdjustment(elements: CarouselElements) {
  const { leadingAdjustment, progress, trailingAdjustment } = loopGeometry(elements);
  const tolerance = 1 / Math.abs(leadingAdjustment);
  const isWithinMiddleCopy = progress >= -tolerance && progress < 1;

  if (isWithinMiddleCopy) return null;
  return progress < 0 ? leadingAdjustment : trailingAdjustment;
}

function loopGeometry(elements: CarouselElements) {
  const direction = getComputedStyle(elements.viewport).direction;
  const viewportStart = viewportStartCoordinate(elements.viewport, direction);
  const leadingStart = elementStartCoordinate(elements.leading, direction);
  const middleStart = elementStartCoordinate(elements.middle, direction);
  const trailingStart = elementStartCoordinate(elements.trailing, direction);
  const leadingAdjustment = middleStart - leadingStart;

  return {
    leadingAdjustment,
    progress: -(middleStart - viewportStart) / leadingAdjustment,
    trailingAdjustment: middleStart - trailingStart,
  };
}

function scrollOneCard(refs: CarouselRefs, move: "next" | "previous") {
  const root = refs.root.current;
  const viewport = refs.viewport.current;
  if (!root || !viewport) return;
  const cards = carouselCards(root);
  if (cards.length < 2) return;

  const direction = getComputedStyle(viewport).direction;
  const viewportStart = viewportStartCoordinate(viewport, direction);
  const currentIndex = closestCardIndex(cards, direction, viewportStart);
  const targetIndex = currentIndex + (move === "next" ? 1 : -1);
  const target = cards[Math.max(0, Math.min(cards.length - 1, targetIndex))];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  viewport.scrollBy({
    behavior: reducedMotion ? "auto" : "smooth",
    left: offsetFromViewportStart(viewport, target),
  });
}

function carouselCards(root: HTMLDivElement) {
  return [...root.querySelectorAll<HTMLElement>(".related-card-shell")];
}

function closestCardIndex(cards: HTMLElement[], direction: string, viewportStart: number) {
  return cards.reduce((closestIndex, card, index) => {
    const closestDistance = Math.abs(elementStartCoordinate(cards[closestIndex], direction) - viewportStart);
    const cardDistance = Math.abs(elementStartCoordinate(card, direction) - viewportStart);
    return cardDistance < closestDistance ? index : closestIndex;
  }, 0);
}

function offsetFromViewportStart(viewport: HTMLDivElement, target: HTMLElement) {
  const direction = getComputedStyle(viewport).direction;
  return elementStartCoordinate(target, direction) - viewportStartCoordinate(viewport, direction);
}

function elementStartCoordinate(element: HTMLElement, direction: string) {
  const bounds = element.getBoundingClientRect();
  return direction === "rtl" ? bounds.right : bounds.left;
}

function viewportStartCoordinate(viewport: HTMLDivElement, direction: string) {
  const bounds = viewport.getBoundingClientRect();
  return direction === "rtl" ? bounds.right : bounds.left;
}

function scrollInstantly(viewport: HTMLDivElement, reference: HTMLElement, horizontalAdjustment: number) {
  const previousSnapType = viewport.style.scrollSnapType;
  const direction = getComputedStyle(viewport).direction;
  const startBeforeScroll = elementStartCoordinate(reference, direction);
  viewport.style.scrollSnapType = "none";
  viewport.scrollBy({ behavior: "instant", left: horizontalAdjustment });

  const contentShift = elementStartCoordinate(reference, direction) - startBeforeScroll;
  if (Math.abs(contentShift + horizontalAdjustment) > 1) {
    viewport.scrollBy({ behavior: "instant", left: -horizontalAdjustment - contentShift });
  }

  viewport.style.scrollSnapType = previousSnapType;
}

function CarouselCopy({
  cloneKind,
  projects,
  ref,
}: {
  cloneKind: "leading" | "middle" | "trailing";
  projects: WorkCarouselProject[];
  ref: RefObject<HTMLDivElement | null>;
}) {
  const isClone = cloneKind !== "middle";

  return (
    <div
      aria-hidden={isClone || undefined}
      className={`work-carousel-copy work-carousel-copy-${cloneKind}`}
      ref={ref}
      role={isClone ? undefined : "list"}
    >
      {projects.map((project) => (
        <CarouselCard cloneKind={cloneKind} key={`${cloneKind}-${project.id}`} project={project} />
      ))}
    </div>
  );
}

function CarouselCard({
  cloneKind,
  project,
}: {
  cloneKind: "leading" | "middle" | "trailing";
  project: WorkCarouselProject;
}) {
  const isClone = cloneKind !== "middle";

  return (
    <article className="related-card-shell" role={isClone ? undefined : "listitem"}>
      <Link
        className="related-card"
        href={`/work/${project.slug}`}
        style={project.style}
        tabIndex={isClone ? -1 : undefined}
      >
        {project.cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- Project media is served by Supabase Storage.
          <img
            alt={project.cover.alt}
            className="related-card-media"
            height={900}
            loading="lazy"
            src={project.cover.url}
            width={1600}
          />
        ) : (
          <div aria-label={project.title} className="related-card-media related-cover-placeholder" role="img" />
        )}
        <div className="related-card-copy">
          <h3>{project.title}</h3>
          <span>{project.kind}</span>
        </div>
      </Link>
    </article>
  );
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path d={direction === "right" ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
    </svg>
  );
}
