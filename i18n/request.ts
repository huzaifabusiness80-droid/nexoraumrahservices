import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE_NAME, isValidLocale } from "./config";

export default getRequestConfig(async () => {
  let locale = DEFAULT_LOCALE;
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
    if (isValidLocale(raw)) {
      locale = raw;
    }
  } catch {
    // Fallback to default locale during static generation
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: "Asia/Riyadh",
  };
});
