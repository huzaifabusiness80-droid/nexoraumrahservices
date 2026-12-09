"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { NextIntlClientProvider } from "next-intl";
import { useRouter } from "next/navigation";
import {
  AppLocale,
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  LOCALE_STORAGE_KEY,
  LOCALES,
  isRtlLocale,
  isValidLocale,
} from "@/i18n/config";
import { translations, TranslationSchema } from "@/lib/translations";
import { UI_STRINGS, UIStrings } from "@/lib/i18n";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import urMessages from "@/messages/ur.json";
import hiMessages from "@/messages/hi.json";
import idMessages from "@/messages/id.json";

export type Language = AppLocale;

const MESSAGES_MAP: Record<AppLocale, typeof enMessages> = {
  en: enMessages,
  ar: arMessages,
  ur: urMessages,
  hi: hiMessages,
  id: idMessages,
};

interface LanguageContextType {
  language: AppLocale;
  locale: AppLocale;
  isRtl: boolean;
  t: TranslationSchema;
  ui: UIStrings;
  setLanguage: (lang: AppLocale) => void;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function applyLocaleToDocument(lang: AppLocale) {
  if (typeof document === "undefined") return;
  const dir = isRtlLocale(lang) ? "rtl" : "ltr";
  document.documentElement.dir = dir;
  document.documentElement.lang = lang;
  document.documentElement.setAttribute("data-lang", lang);
}

function readCookieLocale(): AppLocale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${LOCALE_COOKIE_NAME}=`));
  const val = match ? decodeURIComponent(match.split("=")[1] || "") : "";
  return isValidLocale(val) ? val : null;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [language, setLanguageState] = useState<AppLocale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      const cookieLoc = readCookieLocale();
      const initial = isValidLocale(saved)
        ? saved
        : cookieLoc ?? DEFAULT_LOCALE;
      setLanguageState(initial);
      applyLocaleToDocument(initial);
    } catch {
      applyLocaleToDocument(DEFAULT_LOCALE);
    }
  }, []);

  const setLanguage = useCallback(
    (lang: AppLocale) => {
      if (!isValidLocale(lang)) return;
      setLanguageState(lang);
      try {
        localStorage.setItem(LOCALE_STORAGE_KEY, lang);
        document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(lang)}; path=/; max-age=31536000; SameSite=Lax`;
      } catch {
        // ignore storage errors
      }
      applyLocaleToDocument(lang);
      router.refresh();
    },
    [router]
  );

  const toggleLanguage = useCallback(() => {
    const nextIndex = (LOCALES.indexOf(language) + 1) % LOCALES.length;
    setLanguage(LOCALES[nextIndex]);
  }, [language, setLanguage]);

  const isRtl = isRtlLocale(language);
  const t = language === "ar" ? translations.ar : translations.en;
  const ui = UI_STRINGS[language] || UI_STRINGS.en;
  const activeMessages = MESSAGES_MAP[language] || enMessages;

  return (
    <LanguageContext.Provider
      value={{
        language,
        locale: language,
        isRtl,
        t,
        ui,
        setLanguage,
        toggleLanguage,
      }}
    >
      <NextIntlClientProvider
        locale={language}
        messages={activeMessages}
        timeZone="Asia/Riyadh"
      >
        {children}
      </NextIntlClientProvider>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
