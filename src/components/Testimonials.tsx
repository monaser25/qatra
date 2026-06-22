"use client";

import { useEffect, useState } from "react";

export function Testimonials() {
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
              <span className="mark">“</span>Sanad rebuilt our café brand from
              scratch and our weekend covers doubled within two months. They
              just <em>get</em> hospitality.<span className="mark">”</span>
            </p>
            <div className="tst-by">
              <div className="tst-av ph">
                <div className="ph-label" style={{ fontSize: ".55rem" }}>
                  avatar
                </div>
              </div>
              <div>
                <b>Maya R.</b>
                <span>Owner</span>
              </div>
              <span className="brand">Miso & Morning</span>
            </div>
          </div>
          <div className="tst-card">
            <div className="tst-stars">★★★★★</div>
            <p className="tst-quote">
              <span className="mark">“</span>The strategy work alone paid for
              itself. Our listings now feel like a luxury brand, not a
              real-estate flyer.<span className="mark">”</span>
            </p>
            <div className="tst-by">
              <div className="tst-av ph">
                <div className="ph-label" style={{ fontSize: ".55rem" }}>
                  avatar
                </div>
              </div>
              <div>
                <b>Daniel K.</b>
                <span>Managing Partner</span>
              </div>
              <span className="brand">Haven & Hill</span>
            </div>
          </div>
        </div>
        <div className="tst-slide">
          <div className="tst-card">
            <div className="tst-stars">★★★★★</div>
            <p className="tst-quote">
              <span className="mark">“</span>They translated a complex security
              product into a dashboard our customers actually understand.
              Conversions are up 41%.<span className="mark">”</span>
            </p>
            <div className="tst-by">
              <div className="tst-av ph">
                <div className="ph-label" style={{ fontSize: ".55rem" }}>
                  avatar
                </div>
              </div>
              <div>
                <b>Priya N.</b>
                <span>VP Product</span>
              </div>
              <span className="brand">Signal Vault</span>
            </div>
          </div>
          <div className="tst-card">
            <div className="tst-stars">★★★★★</div>
            <p className="tst-quote">
              <span className="mark">“</span>Responsive, sharp and genuinely
              creative. Working with Sanad feels like having an in-house studio
              without the overhead.<span className="mark">”</span>
            </p>
            <div className="tst-by">
              <div className="tst-av ph">
                <div className="ph-label" style={{ fontSize: ".55rem" }}>
                  avatar
                </div>
              </div>
              <div>
                <b>Omar S.</b>
                <span>Founder</span>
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
          aria-label="Previous"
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
          aria-label="Next"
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
