"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export function Testimonials() {
  const t = useTranslations("TestimonialsCarousel");
  const [activeIndex, setActiveIndex] = useState(0);
  const slides = 2; // Two slides in the original markup

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides);
    }, 6000);
    return () => clearInterval(timer);
  }, [activeIndex]);

  const go = (i: number) => {
    setActiveIndex((i + slides) % slides);
  };

  return (
    <div className="tst-stage reveal">
      <div
        className="tst-track"
        id="tstTrack"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        <div className="tst-slide">
          <div className="tst-card">
            <div className="tst-stars">★★★★★</div>
            <p className="tst-quote">
              {t.rich("items.maya.quote", {
                mark: (chunks) => <span className="mark">{chunks}</span>,
                em: (chunks) => <em>{chunks}</em>
              })}
            </p>
            <div className="tst-by">
              <div className="tst-av ph">
                <div className="ph-label" style={{ fontSize: ".55rem" }}>
                  {t("avatar")}
                </div>
              </div>
              <div>
                <b>Maya R.</b>
                <span>{t("items.maya.role")}</span>
              </div>
              <span className="brand">Miso & Morning</span>
            </div>
          </div>
          <div className="tst-card">
            <div className="tst-stars">★★★★★</div>
            <p className="tst-quote">
              {t.rich("items.daniel.quote", {
                mark: (chunks) => <span className="mark">{chunks}</span>
              })}
            </p>
            <div className="tst-by">
              <div className="tst-av ph">
                <div className="ph-label" style={{ fontSize: ".55rem" }}>
                  {t("avatar")}
                </div>
              </div>
              <div>
                <b>Daniel K.</b>
                <span>{t("items.daniel.role")}</span>
              </div>
              <span className="brand">Haven & Hill</span>
            </div>
          </div>
        </div>
        <div className="tst-slide">
          <div className="tst-card">
            <div className="tst-stars">★★★★★</div>
            <p className="tst-quote">
              {t.rich("items.priya.quote", {
                mark: (chunks) => <span className="mark">{chunks}</span>
              })}
            </p>
            <div className="tst-by">
              <div className="tst-av ph">
                <div className="ph-label" style={{ fontSize: ".55rem" }}>
                  {t("avatar")}
                </div>
              </div>
              <div>
                <b>Priya N.</b>
                <span>{t("items.priya.role")}</span>
              </div>
              <span className="brand">Signal Vault</span>
            </div>
          </div>
          <div className="tst-card">
            <div className="tst-stars">★★★★★</div>
            <p className="tst-quote">
              {t.rich("items.omar.quote", {
                mark: (chunks) => <span className="mark">{chunks}</span>
              })}
            </p>
            <div className="tst-by">
              <div className="tst-av ph">
                <div className="ph-label" style={{ fontSize: ".55rem" }}>
                  {t("avatar")}
                </div>
              </div>
              <div>
                <b>Omar S.</b>
                <span>{t("items.omar.role")}</span>
              </div>
              <span className="brand">Northbeam</span>
            </div>
          </div>
        </div>
      </div>
      <div className="tst-ctrls">
        <button
          className="tst-arrow"
          id="tstPrev"
          aria-label={t("prev")}
          onClick={() => go(activeIndex - 1)}
        >
          <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div className="tst-dots" id="tstDots">
          {Array.from({ length: slides }).map((_, i) => (
            <button
              key={i}
              className={`tst-dot ${i === activeIndex ? "active" : ""}`}
              onClick={() => go(i)}
            ></button>
          ))}
        </div>
        <button
          className="tst-arrow"
          id="tstNext"
          aria-label={t("next")}
          onClick={() => go(activeIndex + 1)}
        >
          <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
