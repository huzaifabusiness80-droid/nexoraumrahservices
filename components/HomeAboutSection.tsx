"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";

export default function HomeAboutSection() {
  const { isRtl } = useLanguage();
  const tAbout = useTranslations("about");
  return (
    <section className="w-full bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 py-16 sm:py-20 lg:py-24 border-b border-zinc-200 dark:border-zinc-800 font-sans">
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading — Standard Site Format */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 sm:mb-16"
        >
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-wider uppercase">
            {tAbout("heading")}
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-zinc-500 tracking-widest uppercase max-w-2xl mx-auto">
            {tAbout("subtitle")}
          </p>
        </motion.div>

        {/* 2-Column: Left Image | Right Heading & Description (No dummy icons, clean & professional) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left: Professional Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 relative w-full h-80 sm:h-96 md:h-[470px] bg-zinc-950 border border-zinc-200 overflow-hidden"
          >
            <Image
              src="/images/hero/slide-2.jpg"
              alt="Nexora Journeys Umrah and Travel Company"
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 600px"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </motion.div>

          {/* Right: Heading, Subtitle & Professional Description */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 flex flex-col justify-center space-y-5"
          >
            <div>
              <span className="text-xs font-bold text-[#c5a059] uppercase tracking-widest block mb-2">
                {tAbout("companyTag")}
              </span>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight leading-snug uppercase">
                {tAbout("bodyTitle")}
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-normal">
              {tAbout("p1")}
            </p>

            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-normal">
              {tAbout("p2")}
            </p>

            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-normal">
              {tAbout("p3")}
            </p>

            {/* Action Button — Golden Theme */}
            <div className="pt-2">
              <Link
                href="/about"
                className="px-6 py-3 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-bold uppercase tracking-widest transition-colors inline-flex items-center gap-2 rounded-none shadow-none cursor-pointer"
              >
                <span>{tAbout("learnMore")}</span>
                <FaArrowRight className={`text-[11px] ${isRtl ? "rotate-180" : ""}`} />
              </Link>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
