"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import HeaderSearch from "@/components/HeaderSearch";
import LanguageThemeSwitchers from "@/components/LanguageThemeSwitchers";
import BrandLogo from "@/components/BrandLogo";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [client, setClient] = useState<{ name: string } | null>(null);
  const tNav = useTranslations("nav");

  useEffect(() => {
    fetch("/api/portal/me")
      .then((res) => res.ok ? res.json() : null)
      .then((data) => setClient(data?.user || null))
      .catch(() => setClient(null));
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-white dark:bg-black border-b border-zinc-200 dark:border-zinc-800 animate-header-enter">
      {/* Full Width Main Header */}
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 h-20 sm:h-24 flex items-center justify-between gap-4">
        {/* Left: Logo */}
        <Link href="/" className="flex items-center group py-1 shrink-0">
          <BrandLogo
            width={260}
            height={100}
            sizes="260px"
            priority
            className="h-16 sm:h-20 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
          />
        </Link>

        {/* Center / Right: Nav Items */}
        <nav className="hidden xl:flex items-center justify-center flex-1 gap-2.5 xl:gap-3.5 2xl:gap-7">
          <Link
            href="/"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-[#c5a059] uppercase transition-colors whitespace-nowrap hover:text-[#b08c47]"
          >
            {tNav("home")}
          </Link>
          <Link
            href="/about"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("about")}
          </Link>
          <Link
            href="/services/umrah-transport"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("transport")}
          </Link>
          <Link
            href="/services/umrah-hotels"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("hotels")}
          </Link>
          <Link
            href="/services/umrah-ziyarat"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("ziyarat")}
          </Link>
          <Link
            href="/services/uae-city-tours"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("cityTours")}
          </Link>
          <Link
            href="/services/uae-desert-safari"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("desertSafari")}
          </Link>
          <Link
            href="/services/uae-car-rental"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("carRental")}
          </Link>
          <Link
            href="/contact"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("contact")}
          </Link>
          <Link
            href="/blogs"
            className="text-[11px] xl:text-[12px] font-bold tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] uppercase transition-colors whitespace-nowrap"
          >
            {tNav("blogs")}
          </Link>
        </nav>

        <HeaderSearch className="hidden xl:block w-44 2xl:w-56 shrink-0" />
        <div className="hidden xl:flex items-center gap-2 shrink-0">
          <LanguageThemeSwitchers compact />
          {client ? (
            <Link href="/portal" className="border border-[#c5a059] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#9f7d3b] dark:text-[#c5a059] hover:bg-[#fffdf7] dark:hover:bg-zinc-900 whitespace-nowrap rounded-lg">
              {client.name}
            </Link>
          ) : (
            <>
              <Link href="/portal/login" className="px-2.5 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 hover:text-[#c5a059] whitespace-nowrap">
                {tNav("signIn")}
              </Link>
              <Link href="/portal/signup" className="bg-[#18181b] dark:bg-[#c5a059] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-white dark:text-black hover:bg-[#c5a059] dark:hover:bg-[#b08c47] whitespace-nowrap rounded-lg">
                {tNav("signUp")}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls (Language + Theme + Menu Button) */}
        <div className="xl:hidden flex items-center gap-2">
          <LanguageThemeSwitchers compact />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-black dark:text-white border border-zinc-200 dark:border-zinc-800 rounded-lg"
            aria-label="Toggle navigation menu"
          >
          {mobileMenuOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
        </div>
      </div>

      <div className="xl:hidden px-4 sm:px-6 pb-3">
        <HeaderSearch className="w-full" />
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden w-full bg-white dark:bg-black border-b border-zinc-200 dark:border-zinc-800 p-6 space-y-4 animate-header-enter">
          <nav className="flex flex-col space-y-3">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-[#c5a059] py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("home")}
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("about")}
            </Link>
            <Link
              href="/services/umrah-transport"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("transport")}
            </Link>
            <Link
              href="/services/umrah-hotels"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("hotels")}
            </Link>
            <Link
              href="/services/umrah-ziyarat"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("ziyarat")}
            </Link>
            <Link
              href="/services/uae-city-tours"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("cityTours")}
            </Link>
            <Link
              href="/services/uae-desert-safari"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("desertSafari")}
            </Link>
            <Link
              href="/services/uae-car-rental"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("carRental")}
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("contact")}
            </Link>
            <Link
              href="/blogs"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold tracking-wider text-zinc-800 dark:text-zinc-200 py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
            >
              {tNav("blogs")}
            </Link>
            {client ? (
              <Link
                href="/portal"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold tracking-wider text-[#9f7d3b] py-2 border-b border-zinc-100 dark:border-zinc-800 uppercase"
              >
                {client.name}
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link href="/portal/login" onClick={() => setMobileMenuOpen(false)} className="border border-zinc-300 dark:border-zinc-700 py-3 text-center text-sm font-bold uppercase rounded-lg">
                  {tNav("signIn")}
                </Link>
                <Link href="/portal/signup" onClick={() => setMobileMenuOpen(false)} className="bg-[#18181b] dark:bg-[#c5a059] text-white dark:text-black py-3 text-center text-sm font-bold uppercase rounded-lg">
                  {tNav("signUp")}
                </Link>
              </div>
            )}
          </nav>

        </div>
      )}
    </header>
  );
}
