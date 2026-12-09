import enMessages from "@/messages/en.json";

type DbTermKey = keyof typeof enMessages.dbTerms;

const KNOWN_DB_KEYS = new Set<string>(Object.keys(enMessages.dbTerms));

/**
 * Translates structured database values (city names, hotel tiers, room categories,
 * booking/payment statuses) using the active next-intl `dbTerms` namespace.
 */
export function translateDbTerm(
  tDb: (key: DbTermKey) => string,
  value?: string | null
): string {
  if (!value) return "";
  const trimmed = value.trim();
  if (KNOWN_DB_KEYS.has(trimmed)) {
    return tDb(trimmed as DbTermKey);
  }
  const upper = trimmed.toUpperCase();
  if (KNOWN_DB_KEYS.has(upper)) {
    return tDb(upper as DbTermKey);
  }
  return value;
}
