import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { pickLocalized } from "@/lib/public/i18n-content";
import {
  getPublishedProjects,
  getPublishedServices,
  type PublishedProject,
  type PublishedService,
} from "@/lib/public/queries";
import { getPublicMarketing } from "@/lib/public/settings";
import { serviceCategoryToPortfolioFilter } from "@/lib/public/service-filter";
import { Editable } from "@/components/admin-edit/Editable";
import { InlineContentTools } from "@/components/admin-edit/InlineContentTools";
import { updateServiceInline } from "@/lib/content/actions";
import type { Json } from "@/lib/supabase/database.types";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import "./services.css";

export const revalidate = 600;

type ServiceDetails = Readonly<{
  audience: string[];
  included: string[];
  steps: string[];
}>;

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.services" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/services"),
  };
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, tFields, tInline, publishedServices, publishedProjects, marketing] = await Promise.all([
    getTranslations("Services"),
    getTranslations("Admin.content.fields"),
    getTranslations("Admin.inlineEdit.content"),
    getPublishedServices(),
    getPublishedProjects(),
    getPublicMarketing(),
  ]);

  async function saveServiceDetails(
    serviceId: string,
    values: Record<string, string>,
  ) {
    "use server";
    return updateServiceInline(serviceId, values);
  }

  const marqueeItems = marketing.marquee.length
    ? marketing.marquee.map((item) => item[locale === "ar" ? "ar" : "en"])
    : [
        t("marquee.appDesign"),
        t("marquee.webDesign"),
        t("marquee.socialMedia"),
        t("marquee.marketingStrategy"),
        t("marquee.branding"),
        t("marquee.uiUx"),
      ];
  const relatedProjectsByServiceId = assignRelatedProjects(
    publishedServices,
    publishedProjects,
  );

  return (
    <main>
      <header className="page-hero" data-screen-label="Services Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.current")}</span>
          </div>
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1>
            {t.rich("hero.title", {
              accent: (chunks) => <span className="it or">{chunks}</span>,
            })}
          </h1>
          <p>{t("hero.description")}</p>
        </div>
      </header>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {Array.from({ length: 2 }, (_, repeat) =>
            marqueeItems.map((item, index) => (
              <span key={`${repeat}:${index}:${item}`}>
                {item} <StarSeparator />
              </span>
            )),
          )}
        </div>
      </div>

      <section className="pad-sm bg-white">
        <div className="wrap">
          <InlineContentTools entity="services" />
          {publishedServices.length ? (
            publishedServices.map((service, index) => (
              <Editable
                capability="content"
                key={service.id}
                label={`${tInline("edit")} ${service.title_en}`}
                fields={[
                  { name: "title_en", label: tFields("title_en"), value: service.title_en, dir: "ltr" },
                  { name: "title_ar", label: tFields("title_ar"), value: service.title_ar || "", dir: "rtl" },
                  { name: "summary_en", label: tFields("summary_en"), value: service.summary_en, dir: "ltr", multiline: true },
                  { name: "summary_ar", label: tFields("summary_ar"), value: service.summary_ar || "", dir: "rtl", multiline: true },
                  { name: "body_en", label: tFields("body_en"), value: service.body_en || "", dir: "ltr", multiline: true },
                  { name: "body_ar", label: tFields("body_ar"), value: service.body_ar || "", dir: "rtl", multiline: true },
                  { name: "steps_en", label: tFields("steps_en"), value: jsonForEditing(service.steps_en), dir: "ltr", multiline: true },
                  { name: "steps_ar", label: tFields("steps_ar"), value: jsonForEditing(service.steps_ar), dir: "rtl", multiline: true },
                ]}
                onSave={saveServiceDetails.bind(null, service.id)}
                render={<ServiceDetail
                  index={index}
                  locale={locale}
                  project={relatedProjectsByServiceId.get(service.id) ?? null}
                  service={service}
                  labels={{
                    audience: t("details.whoItsFor"),
                    included: t("details.whatsIncluded"),
                    process: t("details.process"),
                    relatedWork: t("details.relatedWork"),
                    startProject: t("cta.button"),
                  }}
                />}
              />
            ))
          ) : (
            <div className="content-empty">
              <p>{t("details.empty")}</p>
              <Link className="btn btn-primary btn-sm" href="/contact">
                {t("cta.button")}
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function ServiceDetail({
  index,
  labels,
  locale,
  project,
  service,
}: Readonly<{
  index: number;
  labels: {
    audience: string;
    included: string;
    process: string;
    relatedWork: string;
    startProject: string;
  };
  locale: string;
  project: PublishedProject | null;
  service: PublishedService;
}>) {
  const title = pickLocalized(locale, service.title_en, service.title_ar);
  const summary = pickLocalized(locale, service.summary_en, service.summary_ar);
  const body = pickLocalized(locale, service.body_en, service.body_ar) || summary;
  const details = parseServiceDetails(
    locale === "ar" && service.steps_ar ? service.steps_ar : service.steps_en,
  );
  const projectTitle = project
    ? pickLocalized(locale, project.title_en, project.title_ar)
    : "";

  return (
    <article
      className={`svc-detail reveal${index % 2 ? " is-reversed" : ""}${project?.cover ? "" : " without-media"}`}
      id={service.slug}
    >
      <div className="sd-body">
        <span className="num-tag">{String(index + 1).padStart(2, "0")}</span>
        <h2>{title}</h2>
        <p>{body}</p>

        {details.audience.length || details.included.length ? (
          <div className="sd-cols">
            {details.audience.length ? (
              <ServiceList items={details.audience} title={labels.audience} />
            ) : null}
            {details.included.length ? (
              <ServiceList items={details.included} title={labels.included} />
            ) : null}
          </div>
        ) : null}

        {details.steps.length ? (
          <div aria-label={labels.process} className="sd-steps">
            {details.steps.map((step, stepIndex) => (
              <span className="sd-step" key={`${stepIndex}:${step}`}>
                <b>{stepIndex + 1}</b> {step}
              </span>
            ))}
          </div>
        ) : null}

        <Link href="/contact" className="btn btn-primary btn-sm">
          {labels.startProject}
        </Link>
        <p className="sd-related">
          <Link href={`/portfolio?service=${serviceCategoryToPortfolioFilter(service.category) ?? "all"}`}>
            {labels.relatedWork}{projectTitle ? ` — ${projectTitle}` : ""} →
          </Link>
        </p>
      </div>

      {project?.cover ? (
        <div className="sd-media">
          {/* eslint-disable-next-line @next/next/no-img-element -- Project covers are served by Supabase Storage. */}
          <img
            alt={pickLocalized(
              locale,
              project.cover.alt_en ?? project.title_en,
              project.cover.alt_ar ?? project.title_ar,
            )}
            height={900}
            loading="lazy"
            src={project.cover.url}
            width={1200}
          />
        </div>
      ) : null}
    </article>
  );
}

function ServiceList({ items, title }: Readonly<{ items: string[]; title: string }>) {
  return (
    <div>
      <h4>{title}</h4>
      <ul>
        {items.map((item, index) => (
          <li key={`${index}:${item}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M5 12l5 5L20 7" />
            </svg>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function parseServiceDetails(value: Json | null): ServiceDetails {
  if (Array.isArray(value)) {
    return { audience: [], included: [], steps: stringList(value) };
  }
  if (!value || typeof value !== "object") {
    return { audience: [], included: [], steps: [] };
  }

  return {
    audience: stringList(value.audience ?? value.whoItsFor),
    included: stringList(value.included ?? value.deliverables),
    steps: stringList(value.steps ?? value.process),
  };
}

function stringList(value: Json | undefined): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && Boolean(item.trim()))
    : [];
}

function assignRelatedProjects(
  services: PublishedService[],
  projects: PublishedProject[],
): Map<string, PublishedProject> {
  const assignments = new Map<string, PublishedProject>();
  const usedProjectIds = new Set<string>();

  const assignFirstAvailable = (
    service: PublishedService,
    matchingProjects: PublishedProject[],
    allowReuse = true,
  ) => {
    const project = matchingProjects.find((candidate) =>
      !usedProjectIds.has(candidate.id),
    ) ?? (allowReuse ? matchingProjects[0] : undefined);

    if (!project) return;

    assignments.set(service.id, project);
    usedProjectIds.add(project.id);
  };

  // Prefer the actual project_services relationship over a shared category.
  // Services are served scarcest-first: a service with a single linked project
  // must claim it before a service with five candidates takes it, otherwise the
  // same showcase ends up repeated down the page (Visual Identity has only
  // Global Women Forum, while Websites Full Stack can pick from five).
  const linkedProjectsByService = new Map(
    services.map((service) => [
      service.id,
      projects.filter((project) =>
        project.serviceTitles.some((linkedService) => linkedService.id === service.id),
      ),
    ]),
  );
  const scarcestFirst = [...services]
    .filter((service) => (linkedProjectsByService.get(service.id) ?? []).length > 0)
    .sort((first, second) =>
      (linkedProjectsByService.get(first.id)?.length ?? 0)
      - (linkedProjectsByService.get(second.id)?.length ?? 0));

  for (const service of scarcestFirst) {
    assignFirstAvailable(service, linkedProjectsByService.get(service.id) ?? []);
  }

  // Only use an unused category match to avoid cross-service showcase reuse.
  for (const service of services) {
    if (assignments.has(service.id)) continue;

    const matchingProjects = projects.filter((project) =>
      project.serviceCategories.includes(service.category),
    );
    assignFirstAvailable(service, matchingProjects, false);
  }

  return assignments;
}

function StarSeparator() {
  return (
    <span className="sep">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
      </svg>
    </span>
  );
}

function jsonForEditing(value: Json | null) {
  return value === null ? "" : JSON.stringify(value, null, 2);
}
