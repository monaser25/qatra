import { routing } from "./routing";

export function stripKnownLocalePrefix(path: string) {
  for (const locale of routing.locales) {
    const prefix = `/${locale}`;

    if (path === prefix) {
      return "/";
    }

    if (path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`)) {
      const stripped = path.slice(prefix.length);
      return stripped.startsWith("?") ? `/${stripped}` : stripped || "/";
    }
  }

  return path;
}
