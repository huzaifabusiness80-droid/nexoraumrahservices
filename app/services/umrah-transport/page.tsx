import { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TransportFleetSection from "@/components/TransportFleetSection";
import LocalizedPageHero from "@/components/LocalizedPageHero";
import { TranslatedMessage } from "@/components/TranslatedMessage";

export const metadata: Metadata = {
  title: "Umrah Transport | Private Fleet & Fixed SAR Rates | Nexora Journeys",
  description:
    "Official rate list for VIP Umrah private transportation across Jeddah Airport, Makkah, and Madinah. Fixed prices for Toyota Camry, Hyundai Staria, GMC Yukon, HiAce, Coaster & Luxury Bus in SAR.",
  keywords: [
    "Umrah Transport",
    "Jeddah Airport to Makkah Taxi Fare",
    "Makkah to Madinah Private Car Price",
    "GMC Yukon Umrah Chauffeur",
    "HiAce Van Umrah Rental",
    "Saudi Arabia Pilgrimage Transportation"
  ],
};

export default function UmrahTransportPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] text-zinc-900 flex flex-col font-sans">
      <Header />

      {/* 1. Clean, Professional Top Banner */}
      <LocalizedPageHero
        namespace="pages.transport"
        imageSrc="/images/hero/slide-1.jpg"
        imageAlt="Umrah Transport Fleet"
      />

      {/* 2. Vehicle Fleet with Filtering */}
      <main className="flex-1 w-full">
        <div className="max-w-[1560px] mx-auto w-full px-0 sm:px-0 lg:px-0">
          <div className="text-center py-10 sm:py-12 px-4">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 tracking-wider uppercase">
              <TranslatedMessage namespace="pages.transport" messageKey="selectTitle" />
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-zinc-500 tracking-widest uppercase">
              <TranslatedMessage namespace="pages.transport" messageKey="selectSub" />
            </p>
          </div>
          <TransportFleetSection />
        </div>
      </main>

      <Footer />
    </div>
  );
}
