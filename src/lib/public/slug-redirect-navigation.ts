import "server-only";

import { notFound, permanentRedirect } from "next/navigation";

import { resolvePublishedSlugRedirect } from "@/lib/public/queries";
import {
  slugRedirectDestination,
  type SlugRedirectEntity,
} from "@/lib/public/slug-redirects";

export async function redirectOldSlugOrNotFound(
  entity: SlugRedirectEntity,
  locale: string,
  oldSlug: string,
): Promise<never> {
  const currentSlug = await resolvePublishedSlugRedirect(entity, oldSlug);

  if (!currentSlug || currentSlug === oldSlug) notFound();

  permanentRedirect(slugRedirectDestination(entity, locale, currentSlug));
}
