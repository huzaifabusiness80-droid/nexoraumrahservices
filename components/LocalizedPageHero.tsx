"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

interface LocalizedPageHeroProps {
  namespace: "pages.transport" | "pages.about" | "pages.contact" | "pages.blogs";
  imageSrc?: string;
  imageAlt?: string;
  variant?: "image" | "radial";
}

export default function LocalizedPageHero({
  namespace,
  imageSrc,
  imageAlt = "",
  variant = "image",
}: LocalizedPageHeroProps) {
  const t = useTranslations(namespace);

  if (variant === "radial") {
    return (
      <section className="relative overflow-hidden bg-zinc-950 py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#c5a059]/25 via-zinc-950 to-zinc-950" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.24em] text-[#e4be72]">
            {t("badge")}
          </p>
          <h1 className="text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            {t("subtitle")}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative w-full bg-zinc-950 py-16 sm:py-20 border-b border-zinc-800">
      {imageSrc && (
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <Image
            src={imageSrc}
            alt={imageAlt || t("title")}
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
          />
        </div>
      )}
      <div className="relative z-10 max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span className="inline-block px-4 py-1.5 bg-[#c5a059] text-black text-xs font-bold uppercase tracking-widest mb-3 rounded-sm">
          {t("badge")}
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight uppercase mb-4">
          {t("title")}
        </h1>
        <p className="text-zinc-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          {t("subtitle")}
        </p>
      </div>
    </section>
  );
}
