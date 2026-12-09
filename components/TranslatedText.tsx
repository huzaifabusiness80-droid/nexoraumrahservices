"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

const clientMemoryCache = new Map<string, string>();

interface TranslatedTextProps {
  text: string;
  className?: string;
}

/**
 * Dynamically translates database-driven content (hotel descriptions, tour names,
 * Ziyarat details, etc.) into the active locale with caching and graceful fallback.
 */
export default function TranslatedText({ text, className }: TranslatedTextProps) {
  const locale = useLocale();
  const [translated, setTranslated] = useState(text);

  useEffect(() => {
    if (!text || locale === "en") {
      setTranslated(text);
      return;
    }

    const cacheKey = `${locale}::${text}`;
    const memHit = clientMemoryCache.get(cacheKey);
    if (memHit) {
      setTranslated(memHit);
      return;
    }

    try {
      const storageHit = sessionStorage.getItem(`tr_${cacheKey}`);
      if (storageHit) {
        clientMemoryCache.set(cacheKey, storageHit);
        setTranslated(storageHit);
        return;
      }
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetLocale: locale, texts: [text] }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const result = data?.translations?.[0];
        if (typeof result === "string" && result.trim()) {
          clientMemoryCache.set(cacheKey, result);
          try {
            sessionStorage.setItem(`tr_${cacheKey}`, result);
          } catch {
            // ignore
          }
          setTranslated(result);
        }
      })
      .catch(() => {
        if (!cancelled) setTranslated(text);
      });

    return () => {
      cancelled = true;
    };
  }, [text, locale]);

  if (className) {
    return <span className={className}>{translated}</span>;
  }
  return <>{translated}</>;
}
