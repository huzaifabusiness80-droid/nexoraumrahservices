export const LOCALES = ["en", "ar", "ur", "hi", "id"] as const;
export type AppLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";
export const LOCALE_STORAGE_KEY = "nexora_lang";

export const RTL_LOCALES: ReadonlySet<AppLocale> = new Set(["ar", "ur"]);

export interface LocaleOption {
  code: AppLocale;
  label: string;
  nativeLabel: string;
  shortLabel: string;
  dir: "ltr" | "rtl";
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: "en", label: "English", nativeLabel: "English", shortLabel: "EN", dir: "ltr" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", shortLabel: "AR", dir: "rtl" },
  { code: "ur", label: "Urdu", nativeLabel: "اردو", shortLabel: "UR", dir: "rtl" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", shortLabel: "HI", dir: "ltr" },
  { code: "id", label: "Indonesian", nativeLabel: "Bahasa Indonesia", shortLabel: "ID", dir: "ltr" },
];

export function isValidLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function isRtlLocale(locale: AppLocale): boolean {
  return RTL_LOCALES.has(locale);
}
