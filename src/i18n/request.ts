import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";

import { routing } from "./routing";

type Messages = Record<string, unknown>;

function mergeMessages(base: Messages, override: Messages): Messages {
  return Object.entries(override).reduce<Messages>(
    (messages, [key, value]) => {
      const baseValue = messages[key];

      if (
        baseValue &&
        value &&
        typeof baseValue === "object" &&
        typeof value === "object" &&
        !Array.isArray(baseValue) &&
        !Array.isArray(value)
      ) {
        messages[key] = mergeMessages(
          baseValue as Messages,
          value as Messages,
        );
      } else {
        messages[key] = value;
      }

      return messages;
    },
    { ...base },
  );
}

async function loadMessages(locale: string) {
  return (await import(`../../messages/${locale}.json`)).default as Messages;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;

  if (!hasLocale(routing.locales, requested)) {
    notFound();
  }

  const englishMessages = await loadMessages(routing.defaultLocale);
  const localeMessages =
    requested === routing.defaultLocale
      ? englishMessages
      : mergeMessages(englishMessages, await loadMessages(requested));

  return {
    locale: requested,
    messages: localeMessages,
  };
});

