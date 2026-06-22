"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    // 1. Reveal
    const revObs = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            revObs.unobserve(e.target);
          }
        }),
      { threshold: 0.14 }
    );

    const revealElements = document.querySelectorAll(".reveal");
    revealElements.forEach((el) => revObs.observe(el));

    // Failsafe
    const checkFailsafe = () => {
      setTimeout(() => {
        document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight) el.classList.add("in");
        });
      }, 400);
    };
    
    // In Next.js, window load has often already fired. 
    // Wait a bit, or check if document readyState is complete.
    if (document.readyState === "complete") {
      checkFailsafe();
    } else {
      window.addEventListener("load", checkFailsafe);
    }

    // 2. Count-up
    const counted = new WeakSet();
    const countObs = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting || counted.has(e.target)) return;
          counted.add(e.target);
          const el = e.target as HTMLElement;
          const target = +(el.dataset.count || 0);
          const suf = el.dataset.suffix || "";
          const dur = 1500;
          const t0 = performance.now();

          const tick = (now: number) => {
            const p = Math.min((now - t0) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(eased * target) + suf;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
      { threshold: 0.5 }
    );

    const countElements = document.querySelectorAll("[data-count]");
    countElements.forEach((el) => countObs.observe(el));

    // 3. Process line fill
    const proc = document.querySelector(".proc");
    let procObs: IntersectionObserver | null = null;
    if (proc) {
      procObs = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) proc.classList.add("in");
          }),
        { threshold: 0.3 }
      );
      procObs.observe(proc);
    }

    return () => {
      revealElements.forEach((el) => revObs.unobserve(el));
      countElements.forEach((el) => countObs.unobserve(el));
      if (procObs && proc) procObs.unobserve(proc);
      window.removeEventListener("load", checkFailsafe);
    };
  }, [pathname]);

  return null;
}
