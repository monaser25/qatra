"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { InlineContentTools } from "@/components/admin-edit/InlineContentTools";

export type TestimonialCarouselItem = {
  id: string;
  quote: string;
  clientName: string;
  clientTitle: string;
  companyName: string;
  rating: number | null;
  avatarUrl: string | null;
};

export function Testimonials({ items = [] }: { items?: TestimonialCarouselItem[] }) {
  const t = useTranslations("TestimonialsCarousel");
  const [activeIndex, setActiveIndex] = useState(0);
  const slides = Math.max(1, Math.ceil(items.length / 2));

  useEffect(() => {
    if (slides <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((previousIndex) => (previousIndex + 1) % slides);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides]);

  if (items.length === 0) {
    return (
      <>
        <InlineContentTools entity="testimonials" />
        <div className="content-empty"><p>{t("empty")}</p></div>
      </>
    );
  }

  const go = (index: number) => setActiveIndex((index + slides) % slides);

  return (
    <>
      <InlineContentTools entity="testimonials" />
      <div className="tst-stage reveal">
        <div
          className="tst-track"
          id="tstTrack"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {chunkTestimonials(items).map((slideItems, slideIndex) => (
            <div className="tst-slide" key={slideIndex}>
              {slideItems.map((item) => (
                <div className="inline-content-item" key={item.id}>
                  <TestimonialCard item={item} avatarLabel={t("avatar")} />
                  <InlineContentTools entity="testimonials" itemId={item.id} mode="item" />
                </div>
              ))}
            </div>
          ))}
        </div>
        {slides > 1 ? (
          <div className="tst-ctrls">
            <button className="tst-arrow" aria-label={t("prev")} onClick={() => go(activeIndex - 1)}>
              <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <div className="tst-dots">
              {Array.from({ length: slides }).map((_, index) => (
                <button
                  aria-label={`${index + 1}`}
                  className={`tst-dot ${index === activeIndex ? "active" : ""}`}
                  key={index}
                  onClick={() => go(index)}
                />
              ))}
            </div>
            <button className="tst-arrow" aria-label={t("next")} onClick={() => go(activeIndex + 1)}>
              <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}

function TestimonialCard({
  item,
  avatarLabel,
}: {
  item: TestimonialCarouselItem;
  avatarLabel: string;
}) {
  return (
    <div className="tst-card">
      {item.rating === null ? null : <div className="tst-stars">{ratingStars(item.rating)}</div>}
      <p className="tst-quote">{item.quote}</p>
      <div className="tst-by">
        {item.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- Testimonial avatars are managed CMS media.
          <img alt={item.clientName} className="tst-av" src={item.avatarUrl} />
        ) : (
          <div className="tst-av ph"><div className="ph-label">{avatarLabel}</div></div>
        )}
        <div><b>{item.clientName}</b><span>{item.clientTitle}</span></div>
        <span className="brand">{item.companyName}</span>
      </div>
    </div>
  );
}

function chunkTestimonials(items: TestimonialCarouselItem[]) {
  const chunks: TestimonialCarouselItem[][] = [];
  for (let index = 0; index < items.length; index += 2) {
    chunks.push(items.slice(index, index + 2));
  }
  return chunks;
}

function ratingStars(rating: number) {
  // Never invent a score: a testimonial with no rating renders no stars at all
  // rather than defaulting to five.
  return "★".repeat(Math.max(1, Math.min(5, rating)));
}
