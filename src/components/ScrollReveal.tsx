"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const revealElements = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    revealElements.forEach((element) => element.classList.add("reveal-pending"));

    const revObs = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            e.target.classList.remove("reveal-pending");
            revObs.unobserve(e.target);
          }
        }),
      { threshold: 0.14 }
    );

    revealElements.forEach((el) => revObs.observe(el));
    const revealFailsafe = window.setTimeout(() => {
      revealElements.forEach((element) => {
        element.classList.add("in");
        element.classList.remove("reveal-pending");
      });
    }, 1800);

    const counted = new WeakSet();
    const countObs = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting || counted.has(e.target)) return;
          counted.add(e.target);
          const el = e.target as HTMLElement;
          const target = Number(el.dataset.count);
          const suf = el.dataset.suffix || "";
          if (!Number.isInteger(target) || target < 0) return;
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

    const countElements = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));
    countElements.forEach((el) => countObs.observe(el));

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
      window.clearTimeout(revealFailsafe);
      revealElements.forEach((element) => element.classList.remove("reveal-pending"));
      revObs.disconnect();
      countObs.disconnect();
      procObs?.disconnect();
    };
  }, [pathname]);

  return null;
}
