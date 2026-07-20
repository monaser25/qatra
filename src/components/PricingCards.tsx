import { Link } from "@/i18n/navigation";
import { InlineContentTools } from "@/components/admin-edit/InlineContentTools";
import type { PricingCardContent } from "@/lib/public/pricing";

type Props = Readonly<{
  packages: PricingCardContent[];
  ctaLabel: string;
  featureLimit: number | null;
  scopeLabel: string;
}>;

export function PricingCards({ packages, ctaLabel, featureLimit, scopeLabel }: Props) {
  return (
    <div className="price-grid">
      {packages.map((pricingPackage, index) => (
        <PricingCard
          ctaLabel={ctaLabel}
          featureLimit={featureLimit}
          key={pricingPackage.id}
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
  featureLimit,
  pricingPackage,
  revealClass,
  scopeLabel,
}: Readonly<{
  ctaLabel: string;
  featureLimit: number | null;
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
      {pricingPackage.badge ? (
        <span className="price-badge">{pricingPackage.badge}</span>
      ) : null}
      <h3>{pricingPackage.name}</h3>
      <p className="desc">{pricingPackage.description}</p>
      <div className="price-amt">
        <span className="v pricing-label">{pricingPackage.priceLabel}</span>
        {pricingPackage.period ? (
          <span className="per">{pricingPackage.period}</span>
        ) : null}
      </div>
      <ul className="price-feats">
        {visibleFeatures.map((feature, index) => (
          <li key={`${index}:${feature}`}>
            <CheckIcon />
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
      <PricingLink
        className={pricingPackage.featured ? "btn btn-primary" : "btn btn-ghost"}
        href={pricingPackage.ctaUrl}
        label={ctaLabel}
      />
    </div>
  );
}

function CheckIcon() {
  return (
    <span className="ck">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
        <path d="M5 12l5 5L20 7" />
      </svg>
    </span>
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
