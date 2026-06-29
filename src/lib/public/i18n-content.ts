export function pickLocalized(
  locale: string,
  en: string | null | undefined,
  ar: string | null | undefined,
) {
  return locale === "ar" ? (ar ?? en ?? "") : (en ?? "");
}

export function pickLocalizedList(
  locale: string,
  en: string[] | null | undefined,
  ar: string[] | null | undefined,
) {
  return locale === "ar" && ar?.length ? ar : (en ?? []);
}
