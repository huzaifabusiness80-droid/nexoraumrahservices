import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceImageGallery from "@/components/ServiceImageGallery";
import ServiceReviewsSection from "@/components/ServiceReviewsSection";
import BookServiceModal from "@/components/BookServiceModal";
import TranslatedText from "@/components/TranslatedText";
import { TranslatedMessage } from "@/components/TranslatedMessage";
import prisma from "@/lib/prisma";
import { uaeTours, UaeTourItem } from "@/lib/data/tourData";
import { FaWhatsapp, FaMapMarkerAlt, FaClock, FaCheck, FaCar, FaShieldAlt, FaArrowLeft } from "react-icons/fa";


export const instant = false;

interface Props {
  params: Promise<{ id: string }>;
}

async function getTourData(id: string) {
  try {
    const cityTour = await prisma.uaeCityTour.findFirst({
      where: {
        OR: [
          { slug: id },
          { id: id },
          { title: { equals: id.replace(/-/g, " "), mode: "insensitive" } },
        ],
        isActive: true,
      },
    });

    if (cityTour) {
      return {
        id: cityTour.slug || cityTour.id,
        title: cityTour.title,
        category: "city-tour" as const,
        badge: `${cityTour.city || "Dubai"} Tour`,
        duration: cityTour.duration || "4 - 8 Hours",
        priceAed: Math.round(cityTour.priceAed),
        image: cityTour.image || "/images/hero/slide-1.jpg",
        gallery: cityTour.gallery || [],
        overview: cityTour.description,
        highlights: Array.isArray(cityTour.highlights) && cityTour.highlights.length > 0
          ? cityTour.highlights
          : ["Iconic City Landmarks", "Photo Stops", "Comfortable Transport"],
        inclusions: Array.isArray(cityTour.inclusions) && cityTour.inclusions.length > 0
          ? cityTour.inclusions
          : [
              "Private air-conditioned vehicle pickup & drop-off",
              "Experienced English / Urdu speaking driver-guide",
              "Bottled mineral water",
              "Salik road tolls & parking covered",
            ],
      };
    }

    const safari = await prisma.desertSafariPackage.findFirst({
      where: {
        OR: [
          { slug: id },
          { id: id },
          { title: { equals: id.replace(/-/g, " "), mode: "insensitive" } },
        ],
        isActive: true,
      },
    });

    if (safari) {
      return {
        id: safari.slug || safari.id,
        title: safari.title,
        category: "desert-safari" as const,
        badge: safari.packageType || "Desert Safari",
        duration: safari.timing || "3:00 PM - 9:30 PM",
        priceAed: Math.round(safari.priceAed),
        image: safari.image || "/images/hero/slide-3.jpg",
        gallery: safari.gallery || [],
        overview: safari.description,
        highlights: Array.isArray(safari.activities) && safari.activities.length > 0
          ? safari.activities
          : ["4x4 Dune Bashing", "Camel Ride", "BBQ Dinner", "Live Shows"],
        inclusions: Array.isArray(safari.includes) && safari.includes.length > 0
          ? safari.includes
          : [
              "4x4 Land Cruiser desert dune drive",
              "Camp entertainment & buffet dinner",
              "Unlimited refreshments",
              "Hotel pickup and drop-off",
            ],
      };
    }
  } catch (error) {
    console.error("Error fetching tour from DB:", error);
  }

  // Fallback to static dummy list
  const staticTour = uaeTours.find(
    (t) => t.id === id || t.title.toLowerCase().replace(/\s+/g, "-") === id.toLowerCase()
  );
  return staticTour || null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const tour = await getTourData(id);

  if (!tour) {
    return {
      title: "Tour Not Found | Nexora Journeys",
    };
  }

  return {
    title: `${tour.title} Rates & Private Booking | Nexora Journeys`,
    description: `Book private ${tour.title} in Dubai & UAE. Duration: ${tour.duration}. Rates starting from ${tour.priceAed} AED with hotel transfers.`,
  };
}

export default async function TourDetailPage({ params }: Props) {
  const { id } = await params;
  const tour = await getTourData(id);

  if (!tour) {
    notFound();
  }

  const targetPhone = "447882749006";
  const bookingText = encodeURIComponent(
    `Salam Nexora Journeys, I would like to book the "${tour.title}" (${tour.duration}, ${tour.priceAed} AED${tour.category === "city-tour" ? " fixed per private vehicle, not per person" : tour.category === "desert-safari" ? " fixed package price, not per person" : ""}). Please confirm availability.`
  );
  const waLink = `https://wa.me/${targetPhone}?text=${bookingText}`;
  const galleryImages = "gallery" in tour && Array.isArray(tour.gallery) ? tour.gallery : [];

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col font-sans">
      <Header />

      {/* Breadcrumb Bar */}
      <div className="bg-zinc-100 border-b border-zinc-200 py-3">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 text-xs text-zinc-600 flex items-center gap-2">
          <Link href="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <Link
            href={tour.category === "city-tour" ? "/services/uae-city-tours" : "/services/uae-desert-safari"}
            className="hover:text-black"
          >
            {tour.category === "city-tour" ? "Travels & Tourism" : "UAE Desert Safari"}
          </Link>
          <span>/</span>
          <span className="font-semibold text-zinc-900">{tour.title}</span>
        </div>
      </div>

      <main className="flex-1 max-w-[1560px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          {/* Left Column: Image & Details */}
          <div className="lg:col-span-7 bg-white border border-zinc-200 shadow-sm">
            <ServiceImageGallery
              mainImage={tour.image}
              images={galleryImages}
              alt={tour.title}
              heroHeightClass="h-[380px] sm:h-[520px] lg:h-[600px]"
              topLeftOverlay={
                <span className="px-3 py-1 bg-[#c5a059] text-black text-xs font-bold uppercase tracking-wider">
                  {tour.badge}
                </span>
              }
              bottomOverlay={
                <>
                  <span className="text-xs uppercase tracking-widest text-[#e4be72] font-semibold flex items-center gap-1.5 mb-1">
                    <FaClock /> {tour.duration}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
                    <TranslatedText text={tour.title} />
                  </h1>
                </>
              }
            />

            {/* Overview */}
            <div className="p-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-900 mb-2 pb-2 border-b border-zinc-200">
                Experience Overview
              </h2>
              <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed mb-6">
                <TranslatedText text={tour.overview} />
              </p>

              {/* Highlights */}
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 mb-3 pb-2 border-b border-zinc-200">
                Key Experience Highlights:
              </h3>
              <ul className="space-y-2.5 mb-6 text-xs text-zinc-700">
                {tour.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <FaCheck className="text-[#c5a059] shrink-0 text-xs mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              {/* Inclusions */}
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 mb-3 pb-2 border-b border-zinc-200">
                What&apos;s Included:
              </h3>
              <ul className="space-y-2 text-xs text-zinc-700">
                {tour.inclusions.map((inc, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <FaCheck className="text-emerald-600 shrink-0 text-xs mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Pricing & Booking */}
          <div className="lg:col-span-5 bg-white border border-zinc-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold text-[#8a651f] bg-[#faf5e9] px-2.5 py-1 border border-[#e6c989] uppercase tracking-widest inline-block mb-2">
                Transparent All-Inclusive Rate
              </span>
              <h2 className="text-xl font-extrabold uppercase text-zinc-900 mb-1">
                <TranslatedText text={tour.title} />
              </h2>
              <p className="text-xs text-zinc-500">
                Instant confirmation with direct hotel transfers in Dubai.
              </p>
            </div>

            {/* Price Box */}
            <div className="p-4 border border-[#c5a059]/40 bg-[#fdfbf6] text-center">
              <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider block">
                <TranslatedMessage namespace="common" messageKey="startingFrom" />
              </span>
              <div className="text-3xl font-black text-zinc-950 mt-1">
                {tour.priceAed} <span className="text-sm text-[#9b762c] font-bold"><TranslatedMessage namespace="common" messageKey="aed" /></span>
              </div>
              <span className="text-[11px] text-zinc-500 block mt-1">
                {tour.category === "city-tour"
                  ? "Fixed vehicle rate — not charged per person"
                  : tour.category === "desert-safari"
                    ? "Fixed package price — not charged per person"
                    : "Per Person All-Inclusive"}
              </span>
            </div>

            {/* Booking Actions */}
            <div className="space-y-3 pt-4 border-t border-zinc-200">
              <BookServiceModal
                serviceType={tour.category === "city-tour" ? "UAE_CITY_TOUR" : "DESERT_SAFARI"}
                itemName={tour.title}
                route={tour.duration}
                currency="AED"
                totalPrice={tour.priceAed || null}
                buttonLabel="Book This Tour"
                whatsappUrl={waLink}
                className="w-full py-4 bg-[#c5a059] hover:bg-[#b08c47] text-white text-center font-bold tracking-wider uppercase text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shadow-md"
              />
            </div>
          </div>
        </div>

        <ServiceReviewsSection
          serviceType={tour.category === "city-tour" ? "UAE_CITY_TOUR" : "DESERT_SAFARI"}
          itemSlug={tour.id}
          itemName={tour.title}
        />
      </main>

      <Footer />
    </div>
  );
}
