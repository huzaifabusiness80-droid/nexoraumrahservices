import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LocalizedPageHero from "@/components/LocalizedPageHero";
import { TranslatedMessage } from "@/components/TranslatedMessage";
import {
  FaCheckCircle,
  FaShieldAlt,
  FaUsers,
  FaAward,
  FaCar,
  FaHotel,
  FaMosque,
  FaArrowRight,
  FaWhatsapp,
} from "react-icons/fa";

export const metadata: Metadata = {
  title: "About Us | Nexora Journeys Umrah & Tourism",
  description:
    "Learn about Nexora Journeys, our mission, values, and commitment to serving pilgrims across Makkah, Madinah, Jeddah, and the UAE with excellence, integrity, and comfort.",
  keywords: [
    "About Nexora Journeys",
    "Umrah Chauffeur Company",
    "Makkah Transport Services",
    "Saudi Arabia Pilgrimage Company",
    "Nexora Team",
  ],
};

export default function AboutUsPage() {
  const targetPhone = "447882749006";

  return (
    <div className="min-h-screen bg-[#fcfdfd] text-zinc-900 flex flex-col font-sans">
      <Header />

      {/* Hero Banner */}
      <LocalizedPageHero
        namespace="pages.about"
        imageSrc="/images/hero/slide-2.jpg"
        imageAlt="About Nexora Journeys"
      />

      {/* Main Content */}
      <main className="max-w-[1560px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex-1 space-y-16">
        
        {/* Story & Mission Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold text-[#b58e45] uppercase tracking-wider block">
              <TranslatedMessage namespace="pages.about" messageKey="visionTag" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              <TranslatedMessage namespace="pages.about" messageKey="visionTitle" />
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              <TranslatedMessage namespace="pages.about" messageKey="p1" />
            </p>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              <TranslatedMessage namespace="pages.about" messageKey="p2" />
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                href="/services/umrah-transport"
                className="px-5 py-2.5 bg-[#b58e45] hover:bg-[#9f7932] text-white text-xs sm:text-sm font-semibold rounded-md shadow-2xs transition-colors inline-flex items-center gap-2"
              >
                <span>Explore Fleet</span>
                <FaArrowRight className="text-xs" />
              </Link>
              <Link
                href="/services/umrah-hotels"
                className="px-5 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs sm:text-sm font-semibold rounded-md shadow-2xs transition-colors inline-flex items-center gap-2"
              >
                <span>View Official Hotels</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-gray-200/90 shadow-sm bg-zinc-950">
            <Image
              src="/images/hero/slide-3.jpg"
              alt="Pilgrimage Hospitality"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 600px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-6">
              <div className="text-white">
                <span className="text-xs font-bold text-[#e4be72] uppercase tracking-wider block">
                  <TranslatedMessage namespace="pages.about" messageKey="trustedPartner" />
                </span>
                <p className="text-base sm:text-lg font-bold">
                  <TranslatedMessage namespace="pages.about" messageKey="servingOver" />
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Core Pillars / Values (4 Tiles) */}
        <section className="bg-gray-50 border border-gray-200/80 rounded-2xl p-6 sm:p-10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-[#b58e45] uppercase tracking-wider block mb-1">
              <TranslatedMessage namespace="pages.about" messageKey="corePrinciples" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              <TranslatedMessage namespace="pages.about" messageKey="standardTitle" />
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-2">
              <TranslatedMessage namespace="pages.about" messageKey="standardSub" />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-gray-200/90 rounded-xl p-6 shadow-2xs">
              <div className="w-12 h-12 rounded-lg bg-[#faf6ed] text-[#b58e45] flex items-center justify-center text-xl mb-4 border border-[#e8ce97]">
                <FaShieldAlt />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                <TranslatedMessage namespace="pages.about" messageKey="pillar1Title" />
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                <TranslatedMessage namespace="pages.about" messageKey="pillar1Desc" />
              </p>
            </div>

            <div className="bg-white border border-gray-200/90 rounded-xl p-6 shadow-2xs">
              <div className="w-12 h-12 rounded-lg bg-[#faf6ed] text-[#b58e45] flex items-center justify-center text-xl mb-4 border border-[#e8ce97]">
                <FaCar />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                <TranslatedMessage namespace="pages.about" messageKey="pillar2Title" />
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                <TranslatedMessage namespace="pages.about" messageKey="pillar2Desc" />
              </p>
            </div>

            <div className="bg-white border border-gray-200/90 rounded-xl p-6 shadow-2xs">
              <div className="w-12 h-12 rounded-lg bg-[#faf6ed] text-[#b58e45] flex items-center justify-center text-xl mb-4 border border-[#e8ce97]">
                <FaUsers />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                <TranslatedMessage namespace="pages.about" messageKey="pillar3Title" />
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                <TranslatedMessage namespace="pages.about" messageKey="pillar3Desc" />
              </p>
            </div>

            <div className="bg-white border border-gray-200/90 rounded-xl p-6 shadow-2xs">
              <div className="w-12 h-12 rounded-lg bg-[#faf6ed] text-[#b58e45] flex items-center justify-center text-xl mb-4 border border-[#e8ce97]">
                <FaAward />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                <TranslatedMessage namespace="pages.about" messageKey="pillar4Title" />
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                <TranslatedMessage namespace="pages.about" messageKey="pillar4Desc" />
              </p>
            </div>
          </div>
        </section>

        {/* Key Statistics Bar */}
        <section className="bg-slate-900 dark:bg-zinc-950 border border-transparent dark:border-zinc-800 text-white rounded-2xl p-8 sm:p-12 shadow-lg">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
            <div className="pt-4 sm:pt-0">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#e4be72] block">
                15,000+
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-medium block mt-1">
                <TranslatedMessage namespace="pages.about" messageKey="stat1" />
              </span>
            </div>

            <div className="pt-4 sm:pt-0">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#e4be72] block">
                46+
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-medium block mt-1">
                <TranslatedMessage namespace="pages.about" messageKey="stat2" />
              </span>
            </div>

            <div className="pt-4 sm:pt-0">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#e4be72] block">
                100%
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-medium block mt-1">
                <TranslatedMessage namespace="pages.about" messageKey="stat3" />
              </span>
            </div>

            <div className="pt-4 sm:pt-0">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#e4be72] block">
                24/7
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-medium block mt-1">
                <TranslatedMessage namespace="pages.about" messageKey="stat4" />
              </span>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-gradient-to-r from-[#faf6ed] to-[#f4ede0] dark:from-[#120e07] dark:to-[#0a0a0a] border border-[#e8ce97] dark:border-[#3d3118] rounded-2xl p-8 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-zinc-100 mb-3">
            <TranslatedMessage namespace="pages.about" messageKey="ctaTitle" />
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-zinc-300 max-w-xl mx-auto mb-6 leading-relaxed">
            <TranslatedMessage namespace="pages.about" messageKey="ctaSub" />
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={`https://wa.me/${targetPhone}?text=Salam%20Nexora%20Journeys,%20I%20would%20like%20to%20plan%20my%20Umrah%20trip.`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-6 bg-[#b58e45] hover:bg-[#9f7932] text-white text-xs sm:text-sm font-semibold rounded-md shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <FaWhatsapp className="text-base" />
              <span><TranslatedMessage namespace="pages.about" messageKey="ctaWhatsapp" /></span>
            </a>
            <Link
              href="/contact"
              className="py-3 px-6 bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-800 dark:text-zinc-100 text-xs sm:text-sm font-semibold rounded-md shadow-2xs transition-colors"
            >
              <span><TranslatedMessage namespace="pages.about" messageKey="ctaContact" /></span>
            </Link>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
