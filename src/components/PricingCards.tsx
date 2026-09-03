import { Link } from "@/i18n/navigation";
import { InlineContentTools } from "@/components/admin-edit/InlineContentTools";
import type { PricingCardContent } from "@/lib/public/pricing";

export type PricingMetaPresenter = Readonly<{
  deliveryLabel: string;
  unlimitedRevisions: string;
  noRevisions: string;
  formatDelivery: (days: number) => string;
  formatRevisions: (count: number) => string;
}>;

export type PricingCompareLabels = Readonly<{
  title: string;
  caption: string;
  columnFeatures: string;
  included: string;
  notIncluded: string;
}>;

type Props = Readonly<{
  carouselLabel?: string;
  packages: PricingCardContent[];
  ctaLabel: string;
  detailLabel: string;
  featureLimit: number | null;
  preview?: boolean;
  scopeLabel: string;
  meta?: PricingMetaPresenter;
}>;

export function PricingCards({
  carouselLabel,
  ctaLabel,
  detailLabel,
  featureLimit,
  meta,
  packages,
  preview = false,
  scopeLabel,
}: Props) {
  const isCarousel = preview && packages.length > 1;

  // No aria-roledescription here on purpose. It is announced verbatim, so the
  // hardcoded English "carousel" sat next to an Arabic aria-label and handed a
  // screen reader two languages in one announcement. Dropping it costs nothing:
  // the strip is still a labelled, focusable region, described correctly from
  // role + aria-label alone.
  return (
    <div
      aria-label={isCarousel ? carouselLabel : undefined}
      className={`price-grid${isCarousel ? " price-grid-preview" : ""}`}
      role={isCarousel ? "region" : undefined}
      tabIndex={isCarousel ? 0 : undefined}
    >
      {packages.map((pricingPackage, index) => (
        <PricingCard
          ctaLabel={ctaLabel}
          detailLabel={detailLabel}
          featureLimit={featureLimit}
          key={pricingPackage.id}
          meta={meta}
          pricingPackage={pricingPackage}
          revealClass={`d${Math.min(index + 1, 3)}`}
          scopeLabel={scopeLabel}
        />
      ))}
    </div>
  );
}

function PricingCard({
  ctaLabel,
  detailLabel,
  featureLimit,
  meta,
  pricingPackage,
  revealClass,
  scopeLabel,
}: Readonly<{
  ctaLabel: string;
  detailLabel: string;
  featureLimit: number | null;
  meta: PricingMetaPresenter | undefined;
  pricingPackage: PricingCardContent;
  revealClass: string;
  scopeLabel: string;
}>) {
  const visibleFeatures = featureLimit
    ? pricingPackage.features.slice(0, featureLimit)
    : pricingPackage.features;

  return (
    <div
      className={`price-card reveal ${revealClass}${pricingPackage.featured ? " pop" : ""}`}
    >
      <InlineContentTools entity="packages" itemId={pricingPackage.id} mode="item" />
      {/* The slot renders on every card, badge or not. The badge used to sit
          directly in the flow, so the one card that had it pushed its own
          name, price and feature list ~47px below the other three - the tiers
          are meant to be read across, and nothing lined up. Reserving the row
          everywhere fixes it in every layout (grid, mobile carousel) without
          absolute positioning that a scroll container with `contain:paint`
          would clip. */}
      <span className="price-badge-slot">
        {pricingPackage.badge ? (
          <span className="price-badge">{pricingPackage.badge}</span>
        ) : null}
      </span>
      <h3>{pricingPackage.name}</h3>
      <p className="desc">{pricingPackage.description}</p>
      <div className="price-amt">
        <span className="v pricing-label">{pricingPackage.priceLabel}</span>
        {pricingPackage.period ? (
          <span className="per">{pricingPackage.period}</span>
        ) : null}
      </div>
      {meta ? (
        <PackageMeta
          deliveryDays={pricingPackage.deliveryDays}
          meta={meta}
          revisions={pricingPackage.revisions}
        />
      ) : null}
      <ul className="price-feats">
        {visibleFeatures.map((feature, index) => (
          <li key={`${index}:${feature}`}>
            {/* .price-feats .ck is the circular badge, and .ck svg is what sizes
                the glyph to 13px - the matrix wants the bare icon, the card
                wants it wrapped. */}
            <span className="ck"><CheckIcon /></span>
            {feature}
          </li>
        ))}
      </ul>
      {pricingPackage.serviceNames.length > 0 || pricingPackage.projectNames.length > 0 ? (
        <div className="package-scope" aria-label={scopeLabel}>
          {pricingPackage.serviceNames.map((name) => <span key={`service:${name}`}>{name}</span>)}
          {pricingPackage.projectNames.map((name) => <span key={`project:${name}`}>{name}</span>)}
        </div>
      ) : null}
      <div className="price-card-actions">
        <PricingLink
          className={pricingPackage.featured ? "btn btn-primary" : "btn btn-ghost"}
          href={pricingPackage.ctaUrl}
          label={ctaLabel}
        />
        <Link className="btn btn-ghost package-detail-link" href={`/packages/${pricingPackage.slug}`}>
          {detailLabel}
        </Link>
      </div>
    </div>
  );
}

function PackageMeta({
  deliveryDays,
  meta,
  revisions,
}: Readonly<{
  deliveryDays: number | null;
  meta: PricingMetaPresenter;
  revisions: number | null;
}>) {
  const revisionText =
    revisions === null
      ? meta.unlimitedRevisions
      : revisions === 0
        ? meta.noRevisions
        : meta.formatRevisions(revisions);

  return (
    <ul className="price-meta">
      {deliveryDays !== null ? (
        <li>
          <span className="mi">
            <ClockIcon />
          </span>
          <span>
            {meta.deliveryLabel}: {meta.formatDelivery(deliveryDays)}
          </span>
        </li>
      ) : null}
      <li>
        <span className="mi">
          <RefreshIcon />
        </span>
        <span>{revisionText}</span>
      </li>
    </ul>
  );
}

function buildFeatureRows(packages: PricingCardContent[]): string[] {
  const seen = new Set<string>();
  const rows: string[] = [];
  for (const pricingPackage of packages) {
    for (const feature of pricingPackage.features) {
      if (!seen.has(feature)) {
        seen.add(feature);
        rows.push(feature);
      }
    }
  }
  return rows;
}

export function PricingMatrix({
  labels,
  packages,
}: Readonly<{ labels: PricingCompareLabels; packages: PricingCardContent[] }>) {
  const featureRows = buildFeatureRows(packages);

  return (
    <div className="price-compare">
      <h2>{labels.title}</h2>
      <div
        aria-label={labels.caption}
        className="price-matrix-scroll"
        role="region"
        tabIndex={0}
      >
        <table className="price-matrix">
          <caption>{labels.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{labels.columnFeatures}</th>
              {packages.map((pricingPackage) => (
                <th
                  className={pricingPackage.featured ? "featured-col" : undefined}
                  key={pricingPackage.id}
                  scope="col"
                >
                  {pricingPackage.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {featureRows.map((feature) => (
              <tr key={feature}>
                <th scope="row">{feature}</th>
                {packages.map((pricingPackage) => {
                  const included = pricingPackage.features.includes(feature);
                  return (
                    <td
                      className={pricingPackage.featured ? "featured-col" : undefined}
                      key={pricingPackage.id}
                    >
                      <span aria-hidden="true" className={`mk ${included ? "yes" : "no"}`}>
                        {included ? <CheckIcon /> : "—"}
                      </span>
                      <span className="sr-only">
                        {included ? labels.included : labels.notIncluded}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.5V12l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d="M20 12a8 8 0 1 1-8-8c2.6 0 4.9 1.2 6.4 3.1" strokeLinecap="round" />
      <path d="M20 4v4h-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PricingLink({
  className,
  href,
  label,
}: Readonly<{ className: string; href: string; label: string }>) {
  if (href.startsWith("/")) {
    return (
      <Link className={className} href={href}>
        {label}
      </Link>
    );
  }

  return (
    <a className={className} href={href} rel="noreferrer noopener" target="_blank">
      {label}
    </a>
  );
}
