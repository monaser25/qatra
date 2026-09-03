"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

type Locale = "en" | "ar";

type Props = Readonly<{
  kind?: "project" | "story";
  locale: Locale;
  slug: string;
}>;

const DESKTOP_WIDTH = 1440;
const DESKTOP_HEIGHT = 900;

export function ProjectDraftPreview({ kind = "project", locale, slug }: Props) {
  const t = useTranslations("Admin.content.wizard.review.preview");
  const viewportRef = useRef<HTMLDivElement>(null);
  const [previewLocale, setPreviewLocale] = useState<Locale>(locale);
  const [scale, setScale] = useState(0.5);
  const href = previewHref(kind, slug, previewLocale);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateScale = (inlineSize: number) => {
      setScale(Math.min(inlineSize / DESKTOP_WIDTH, 1));
    };
    updateScale(viewport.clientWidth);

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) updateScale(entry.contentRect.width);
    });
    observer.observe(viewport);

    return () => observer.disconnect();
  }, []);

  return (
    <section className="project-review-preview">
      <header className="project-review-preview-header">
        <div>
          <span>{t("desktopViewport")}</span>
          <h3>{t("heading")}</h3>
          <p>{t("description")}</p>
        </div>
        <a
          className="project-review-preview-open"
          href={href}
          rel="noreferrer noopener"
          target="_blank"
        >
          {t("openFullSize")}
        </a>
      </header>

      <div
        aria-label={t("languageLabel")}
        className="project-review-preview-languages"
        role="group"
      >
        {(["en", "ar"] as const).map((language) => (
          <button
            aria-pressed={previewLocale === language}
            className={previewLocale === language ? "is-active" : undefined}
            key={language}
            onClick={() => setPreviewLocale(language)}
            type="button"
          >
            {t(`languages.${language}`)}
          </button>
        ))}
      </div>

      <div
        className="project-review-preview-viewport"
        ref={viewportRef}
        style={{ blockSize: DESKTOP_HEIGHT * scale }}
      >
        <iframe
          key={href}
          src={href}
          style={{ transform: `scale(${scale})` }}
          title={t(kind === "project" ? "frameTitle" : "storyFrameTitle", {
            language: t(`languages.${previewLocale}`),
          })}
        />
      </div>
    </section>
  );
}

function previewHref(
  kind: "project" | "story",
  slug: string,
  locale: Locale,
) {
  const searchParams = new URLSearchParams({
    kind,
    locale,
    slug,
  });
  return `/api/draft?${searchParams.toString()}`;
}
