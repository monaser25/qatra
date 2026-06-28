"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";

type ThemeConfig = {
  theme: string;
  themeD: string;
  themeSoft: string;
  themeBg: string;
  themeInk: string;
};

export default function ThemeToggle({ themeConfig }: { themeConfig?: ThemeConfig }) {
  const [on, setOn] = useState(true);
  const t = useTranslations("ThemeToggle");

  useEffect(() => {
    document.querySelectorAll('.cs-hero, [style*="--theme-bg"], .btn-primary, .cs-quote').forEach(el => {
      (el as HTMLElement).style.transition = 'background .6s var(--ease), color .6s var(--ease)';
    });
  }, [on]);

  useEffect(() => {
    if (!themeConfig) return;

    const root = document.documentElement;

    if (on) {
      root.style.setProperty("--theme", themeConfig.theme);
      root.style.setProperty("--theme-d", themeConfig.themeD);
      root.style.setProperty("--theme-soft", themeConfig.themeSoft);
      root.style.setProperty("--theme-bg", themeConfig.themeBg);
      root.style.setProperty("--theme-ink", themeConfig.themeInk);
    } else {
      root.style.removeProperty("--theme");
      root.style.removeProperty("--theme-d");
      root.style.removeProperty("--theme-soft");
      root.style.removeProperty("--theme-bg");
      root.style.removeProperty("--theme-ink");
    }

    return () => {
      root.style.removeProperty("--theme");
      root.style.removeProperty("--theme-d");
      root.style.removeProperty("--theme-soft");
      root.style.removeProperty("--theme-bg");
      root.style.removeProperty("--theme-ink");
    };
  }, [on, themeConfig]);

  return (
    <>
      <button className="theme-toggle" onClick={() => setOn(!on)} style={{ marginTop: "26px" }}>
        <span className="sw"></span> {t("label")} <b style={{ color: "#fff" }}>{on ? t("on") : t("off")}</b>
      </button>
    </>
  );
}
