type BrandLogoProps = Readonly<{
  compact?: boolean;
  inverse?: boolean;
}>;

export function BrandLogo({ compact = false, inverse = false }: BrandLogoProps) {
  return (
    <span className={`brand-logo${compact ? " is-compact" : ""}${inverse ? " is-inverse" : ""}`}>
      <svg aria-hidden="true" className="brand-logo-mark" viewBox="0 0 64 64">
        <path
          className="brand-logo-q"
          d="M32 5C17.1 5 5 17.1 5 32s12.1 27 27 27c5.7 0 11-1.8 15.4-4.8L55 61l4-5-7.4-6.5A26.8 26.8 0 0 0 59 32C59 17.1 46.9 5 32 5Zm0 10c9.4 0 17 7.6 17 17 0 4.2-1.5 8-4 11l-5.7-5-4 5 3.7 3.3A17 17 0 1 1 32 15Z"
        />
        <path
          className="brand-logo-drop"
          d="M32 14c-5.2 7.2-9.2 12.5-9.2 18.2A9.2 9.2 0 0 0 32 41.4a9.2 9.2 0 0 0 9.2-9.2C41.2 26.5 37.2 21.2 32 14Z"
        />
        <path
          className="brand-logo-shine"
          d="M29.6 24.1c-2.2 3.3-3.5 5.6-3.5 8.3 0 1.8.8 3.5 2.1 4.6-.4-4.5.4-8.6 1.4-12.9Z"
        />
      </svg>
      {!compact ? (
        <span className="brand-logo-type">
          <strong>Qatra</strong>
          <small>Creative studio</small>
        </span>
      ) : null}
    </span>
  );
}
