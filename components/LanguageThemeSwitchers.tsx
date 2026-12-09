"use client";

import { useEffect, useRef, useState } from "react";
import { FaChevronDown, FaGlobe, FaMoon, FaSun } from "react-icons/fa";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { LOCALE_OPTIONS } from "@/i18n/config";

interface LanguageThemeSwitchersProps {
  compact?: boolean;
  fullWidth?: boolean;
  dropdownUp?: boolean;
}

export default function LanguageThemeSwitchers({
  compact = false,
  fullWidth = false,
  dropdownUp = false,
}: LanguageThemeSwitchersProps) {
  const { language, setLanguage } = useLanguage();
  const tCommon = useTranslations("common");
  const { isDark, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentLang =
    LOCALE_OPTIONS.find((opt) => opt.code === language) || LOCALE_OPTIONS[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`flex items-center gap-1.5 ${fullWidth ? "w-full justify-between" : ""}`}
    >
      {/* Language Selector */}
      <div className={`relative ${fullWidth ? "flex-1" : ""}`}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={tCommon("language")}
          aria-expanded={open}
          className={`flex items-center justify-between gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 hover:border-[#c5a059] transition-colors cursor-pointer ${
            compact ? "px-2.5 py-1.5 text-[11px]" : "px-3 py-2 text-xs"
          } ${fullWidth ? "w-full" : ""}`}
        >
          <span className="flex items-center gap-1.5">
            <FaGlobe className="text-[#c5a059] text-xs shrink-0" />
            <span className="font-medium">
              {compact ? currentLang.shortLabel : currentLang.nativeLabel}
            </span>
          </span>
          <FaChevronDown
            className={`text-[9px] text-zinc-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div
            className={`absolute ${
              dropdownUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
            } end-0 z-50 min-w-[170px] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-black shadow-xl py-1.5`}
          >
            {LOCALE_OPTIONS.map((opt) => {
              const active = opt.code === language;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setLanguage(opt.code);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-start text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active
                      ? "bg-[#faf6ed] dark:bg-[#1a150b] text-[#9f7d3b] dark:text-[#c5a059] font-semibold"
                      : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  }`}
                >
                  <span>{opt.nativeLabel}</span>
                  <span className="text-[10px] uppercase tracking-wider text-zinc-400">
                    {opt.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Theme Toggle (Pure Black Dark / Clean Light) */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? tCommon("lightMode") : tCommon("darkMode")}
        title={isDark ? tCommon("lightMode") : tCommon("darkMode")}
        className={`flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 hover:border-[#c5a059] transition-colors cursor-pointer shrink-0 ${
          compact ? "px-2.5 py-1.5 text-[11px]" : "px-3 py-2 text-xs"
        }`}
      >
        {isDark ? (
          <FaSun className="text-[#c5a059] text-xs shrink-0" />
        ) : (
          <FaMoon className="text-zinc-700 text-xs shrink-0" />
        )}
        {!compact && (
          <span className="font-medium">
            {isDark ? tCommon("lightMode") : tCommon("darkMode")}
          </span>
        )}
      </button>
    </div>
  );
}
