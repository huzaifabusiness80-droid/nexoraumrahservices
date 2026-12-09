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
import { allHotels } from "@/lib/data/hotelData";
import {
  formatHotelPriceValidity,
  formatHotelDate,
  resolveHotelPricingForDates,
  isValidHotelDate,
} from "@/lib/hotelPricing";
import {
  FaWhatsapp,
  FaMapMarkerAlt,
  FaWalking,
  FaStar,
  FaCheck,
  FaShieldAlt,
  FaUserFriends,
  FaBed,
  FaCalendarAlt,
  FaClock,
} from "react-icons/fa";

export const instant = false;

interface Props {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ checkIn?: string; checkOut?: string }>;
}

interface HotelRoomDetail {
  id?: string;
  roomType: string;
  capacity: number;
  pricePerNight: number;
  totalPrice?: number;
  hasKaabaView: boolean;
}

interface ProcessedHotel {
  id: string;
  name: string;
  city: "makkah" | "madinah";
  stars: number;
  location: string;
  mapLocation?: string | null;
  distance: string;
  image: string;
  gallery: string[];
  startingPrice: number;
  sharingBed?: number;
  quadBed?: number;
  quintBed?: number;
  isContactPricing: boolean;
  priceValidFrom?: string | null;
  priceValidUntil?: string | null;
  validity: string;
  description: string;
  amenities: string[];
  rooms: HotelRoomDetail[];
  pricingDetails?: {
    hasPrice: boolean;
    isDateFiltered: boolean;
    isValidForDates: boolean;
    rateSource: string;
    rateDescription: string;
    nights: number;
    totalPrice: number;
    checkIn?: string;
    checkOut?: string;
    appliedPeriod?: any;
  };
}

async function getHotelData(
  id: string,
  checkIn?: string,
  checkOut?: string
): Promise<ProcessedHotel | null> {
  const validCheckIn = isValidHotelDate(checkIn) ? checkIn : undefined;
  const validCheckOut = isValidHotelDate(checkOut) ? checkOut : undefined;

  try {
    const hotel = await prisma.hotel.findFirst({
      where: {
        OR: [
          { slug: id },
          { id: id },
          { name: { equals: id.replace(/-/g, " "), mode: "insensitive" } },
        ],
        isActive: true,
      },
      include: {
        rooms: { orderBy: { pricePerNight: "asc" } },
        pricePeriods: { orderBy: { validFrom: "asc" } },
      },
    });

    if (hotel) {
      const pricing = resolveHotelPricingForDates(
        hotel,
        validCheckIn || null,
        validCheckOut || null
      );

      const rawRoomsList = pricing.effectiveRooms.length > 0 ? pricing.effectiveRooms : hotel.rooms;
      const dbRooms: HotelRoomDetail[] = rawRoomsList.map((r: any) => ({
        id: r.id,
        roomType: r.roomType.trim(),
        capacity: r.capacity || 2,
        pricePerNight: Math.round(r.pricePerNight),
        totalPrice: r.totalPrice ? Math.round(r.totalPrice) : Math.round(r.pricePerNight * pricing.nights),
        hasKaabaView: Boolean(r.hasKaabaView),
      }));

      const sharingRoom = dbRooms.find((r) => r.roomType.toLowerCase().includes("sharing"));
      const standardRoom = dbRooms.find((r) =>
        r.roomType.toLowerCase().includes("quad") ||
        r.roomType.toLowerCase().includes("double") ||
        r.roomType.toLowerCase().includes("standard")
      );
      const quintRoom = dbRooms.find((r) => r.roomType.toLowerCase().includes("quint"));

      const finalStartingPrice = pricing.hasPrice
        ? pricing.effectiveStartingPrice
        : Math.round(hotel.startingPrice || 0);

      // Fallback default rooms if no room types configured in DB
      const finalRooms =
        dbRooms.length > 0
          ? dbRooms
          : [
              {
                roomType: "Double Room (Standard)",
                capacity: 2,
                pricePerNight: Math.round(finalStartingPrice || 350),
                totalPrice: Math.round((finalStartingPrice || 350) * pricing.nights),
                hasKaabaView: false,
              },
              {
                roomType: "Triple Room",
                capacity: 3,
                pricePerNight: Math.round((finalStartingPrice || 350) * 1.15),
                totalPrice: Math.round((finalStartingPrice || 350) * 1.15 * pricing.nights),
                hasKaabaView: false,
              },
              {
                roomType: "Quad Room",
                capacity: 4,
                pricePerNight: Math.round((finalStartingPrice || 350) * 1.3),
                totalPrice: Math.round((finalStartingPrice || 350) * 1.3 * pricing.nights),
                hasKaabaView: false,
              },
            ];

      return {
        id: hotel.slug || hotel.id,
        name: hotel.name,
        city: (hotel.city?.toLowerCase() === "madinah" ? "madinah" : "makkah") as "makkah" | "madinah",
        stars: hotel.stars || 5,
        location: hotel.address || (hotel.city?.toLowerCase() === "makkah" ? "Ibrahim Khalil Road" : "Markazia Central Area"),
        mapLocation: hotel.address,
        distance: hotel.distance || "Walking Distance",
        image: hotel.image,
        gallery: hotel.gallery || [],
        startingPrice: finalStartingPrice,
        sharingBed: sharingRoom ? sharingRoom.pricePerNight : undefined,
        quadBed: standardRoom ? standardRoom.pricePerNight : finalStartingPrice,
        quintBed: quintRoom ? quintRoom.pricePerNight : undefined,
        isContactPricing: pricing.isContactPricing || !pricing.hasPrice,
        priceValidFrom: hotel.priceValidFrom,
        priceValidUntil: hotel.priceValidUntil,
        validity: pricing.rateDescription || formatHotelPriceValidity(hotel.priceValidFrom, hotel.priceValidUntil) || "Current Umrah Season",
        description:
          hotel.description ||
          `Luxury pilgrimage lodging at ${hotel.name} located conveniently in ${hotel.city}. Complete with 24/7 reception, modern ensuite amenities, and verified booking confirmation.`,
        amenities:
          Array.isArray(hotel.amenities) && hotel.amenities.length > 0
            ? hotel.amenities
            : [
                "Air-conditioned rooms with private ensuite bathrooms",
                "Daily housekeeping & clean linen supply",
                "Fast elevators & 24-hour reception desk",
                "High-speed complimentary WiFi",
                "Proximity to restaurants, grocery stores & pharmacies",
              ],
        rooms: finalRooms,
        pricingDetails: {
          hasPrice: pricing.hasPrice,
          isDateFiltered: pricing.isDateFiltered,
          isValidForDates: pricing.isValidForDates,
          rateSource: pricing.rateSource,
          rateDescription: pricing.rateDescription,
          nights: pricing.nights,
          totalPrice: pricing.totalPrice,
          checkIn: validCheckIn,
          checkOut: validCheckOut,
          appliedPeriod: pricing.appliedPeriod,
        },
      };
    }
  } catch (error) {
    console.error("Error fetching hotel from DB:", error);
  }

  // Fallback to static dummy list
  const staticHotel = allHotels.find(
    (h) => h.id === id || h.name.toLowerCase().replace(/\s+/g, "-") === id.toLowerCase()
  );

  if (staticHotel) {
    const staticRooms: HotelRoomDetail[] = [];
    if (staticHotel.sharingBed) {
      staticRooms.push({
        roomType: "Sharing Bed (Single Bed in Quad Room)",
        capacity: 1,
        pricePerNight: staticHotel.sharingBed,
        hasKaabaView: false,
      });
    }
    if (staticHotel.quadBed) {
      staticRooms.push({
        roomType: "Double / Triple / Quad Standard Room",
        capacity: 4,
        pricePerNight: staticHotel.quadBed,
        hasKaabaView: false,
      });
    }
    if (staticHotel.quintBed) {
      staticRooms.push({
        roomType: "Quint Room (5 Beds)",
        capacity: 5,
        pricePerNight: staticHotel.quintBed,
        hasKaabaView: false,
      });
    }

    return {
      id: staticHotel.id,
      name: staticHotel.name,
      city: staticHotel.city,
      stars: staticHotel.stars || 4,
      location: staticHotel.location,
      mapLocation: staticHotel.location,
      distance: staticHotel.distance,
      image: staticHotel.image,
      gallery: [],
      startingPrice: staticHotel.sharingBed || staticHotel.quadBed || 150,
      sharingBed: staticHotel.sharingBed || undefined,
      quadBed: staticHotel.quadBed || undefined,
      quintBed: staticHotel.quintBed || undefined,
      isContactPricing: false,
      priceValidFrom: null,
      priceValidUntil: null,
      validity: staticHotel.validity || "Current Umrah Season",
      description: staticHotel.description,
      amenities: staticHotel.amenities,
      rooms: staticRooms,
    };
  }

  return null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const sp = searchParams ? await searchParams : {};
  const hotel = await getHotelData(id, sp.checkIn, sp.checkOut);

  if (!hotel) {
    return {
      title: "Hotel Not Found | Nexora Journeys",
    };
  }

  const cityName = hotel.city === "makkah" ? "Makkah Al-Mukarramah" : "Madinah Al-Munawwarah";
  const hasPrice = !hotel.isContactPricing && hotel.startingPrice > 0;

  return {
    title: `${hotel.name} ${hasPrice ? "Rates & Booking" : "Price Quote"} | Hotels in ${cityName} | Nexora Journeys`,
    description: hasPrice
      ? `Official rates for ${hotel.name} in ${cityName} (${hotel.location}, ${hotel.distance}). Room tariffs starting from ${hotel.startingPrice} SAR.`
      : `Contact Nexora Journeys for current room rates and availability at ${hotel.name} in ${cityName}.`,
    keywords: [
      `${hotel.name} rates`,
      `${hotel.name} ${hotel.city}`,
      `Hotels in ${hotel.location}`,
      "Umrah hotel booking SAR",
      "Nexora Journeys Hotels",
    ],
  };
}

export default async function HotelDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = searchParams ? await searchParams : {};
  const checkIn = sp.checkIn || "";
  const checkOut = sp.checkOut || "";
  const hotel = await getHotelData(id, checkIn, checkOut);

  if (!hotel) {
    notFound();
  }

  const targetPhone = "447882749006";
  const pricing = hotel.pricingDetails;
  const hasPrice = pricing ? pricing.hasPrice : !hotel.isContactPricing && hotel.startingPrice > 0;
  const isDateFiltered = Boolean(pricing?.isDateFiltered);
  const nights = pricing?.nights || 1;
  const cityName = hotel.city === "makkah" ? "Makkah" : "Madinah";

  const dateSnippet = isDateFiltered
    ? ` for ${nights} nights (Check-in: ${formatHotelDate(checkIn)}${checkOut ? `, Check-out: ${formatHotelDate(checkOut)}` : ""})`
    : "";
  const priceSnippet = hasPrice
    ? `. Rate: SAR ${hotel.startingPrice}/night${isDateFiltered ? ` (Total: SAR ${pricing?.totalPrice})` : ""}`
    : "";

  const bookingText = encodeURIComponent(
    `Salam Nexora Journeys, I would like to ${hasPrice ? "book" : "get a price quote for"} "${hotel.name}" in ${cityName} (${hotel.location}, ${hotel.distance})${dateSnippet}${priceSnippet}. Please confirm room availability.`
  );
  const waLink = `https://wa.me/${targetPhone}?text=${bookingText}`;
  const galleryImages = "gallery" in hotel && Array.isArray(hotel.gallery) ? hotel.gallery : [];
  const mapLocation = hotel.mapLocation;
  const mapQuery = [hotel.name, mapLocation, cityName].filter(Boolean).join(", ");
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`;

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-zinc-900 flex flex-col font-sans">
      <Header />

      {/* Breadcrumb Bar */}
      <div className="bg-zinc-100 border-b border-zinc-200 py-3">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 text-xs text-zinc-600 flex items-center gap-2">
          <Link href="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <Link href="/services/umrah-hotels" className="hover:text-black">Umrah Hotels</Link>
          <span>/</span>
          <span className="capitalize">{hotel.city}</span>
          <span>/</span>
          <span className="font-semibold text-zinc-900">{hotel.name}</span>
        </div>
      </div>

      <main className="flex-1 max-w-[1560px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Top Header Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          {/* Left: Hotel Main Media & Quick Specs */}
          <div className="lg:col-span-7 bg-white border border-zinc-200 shadow-sm overflow-hidden rounded-xl">
            <ServiceImageGallery
              mainImage={hotel.image}
              images={galleryImages}
              alt={hotel.name}
              heroHeightClass="h-[380px] sm:h-[520px] lg:h-[600px]"
              topLeftOverlay={
                <span
                  className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded ${
                    hotel.city === "makkah" ? "bg-[#c5a059] text-black" : "bg-emerald-600 text-white"
                  }`}
                >
                  {cityName} Hotel
                </span>
              }
              bottomOverlay={
                <>
                  <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
                    {hotel.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-300 flex items-center gap-2 mt-1">
                    <FaMapMarkerAlt className="text-[#c5a059]" />
                    <span>{hotel.location}</span>
                    <span>•</span>
                    <span>{hotel.distance === "Shuttle" ? "Free 24/7 Shuttle to Haram" : `${hotel.distance} Walking Distance`}</span>
                  </p>
                </>
              }
            />

            {/* Quick Specs Bar */}
            <div className="p-6 border-t border-zinc-200">
              <div className="grid grid-cols-3 gap-4 text-center divide-x divide-zinc-200">
                <div className="px-2">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                    Distance to Haram
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold text-zinc-900 flex items-center justify-center gap-1.5 mt-1">
                    <FaWalking className="text-[#c5a059]" />
                    <span>{hotel.distance}</span>
                  </p>
                </div>
                <div className="px-2">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                    Property Rating
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold text-zinc-900 flex items-center justify-center gap-1 mt-1">
                    <span className="flex text-amber-400">
                      {[...Array(hotel.stars || 5)].map((_, i) => (
                        <FaStar key={i} className="text-[10px]" />
                      ))}
                    </span>
                    <span className="ml-0.5">{hotel.stars}-Star</span>
                  </p>
                </div>
                <div className="px-2">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                    {hasPrice ? (isDateFiltered ? <TranslatedMessage namespace="hotels" messageKey="checkIn" /> : <TranslatedMessage namespace="common" messageKey="startingFrom" />) : <TranslatedMessage namespace="common" messageKey="contactForPricing" />}
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold text-zinc-900 flex items-center justify-center gap-1 mt-1">
                    {hasPrice ? (
                      <>
                        <span className="text-sm font-black text-[#c5a059]">{hotel.startingPrice}</span>
                        <span className="text-[10px] text-zinc-500 uppercase"><TranslatedMessage namespace="common" messageKey="sar" /> / <TranslatedMessage namespace="common" messageKey="perNight" /></span>
                      </>
                    ) : (
                      <span className="text-amber-800 text-xs font-semibold"><TranslatedMessage namespace="common" messageKey="contactForPricing" /></span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Booking & Pricing Action Box */}
          <div className="lg:col-span-5 bg-white border border-zinc-200 p-6 sm:p-7 shadow-sm space-y-6 rounded-xl">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[11px] font-bold text-[#c5a059] uppercase tracking-widest block mb-1">
                Verified Hotel Tariff
              </span>
              <h2 className="text-xl font-extrabold text-zinc-900 uppercase">
                <TranslatedText text={hotel.name} />
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Official agency rates in Saudi Riyals (SAR). Complete hotel reservations with partner confirmation.
              </p>
            </div>

            {/* Travel Dates Display / Selector */}
            <div className="bg-[#faf6ed] border border-[#e8dcbf] rounded-lg p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#866526] uppercase">
                <span className="flex items-center gap-1.5">
                  <FaCalendarAlt className="text-[#c5a059]" />
                  <span>Travel Dates</span>
                </span>
                {isDateFiltered && (
                  <span className="bg-white/80 px-2 py-0.5 rounded text-[10px] border border-[#e8dcbf]">
                    {nights} {nights === 1 ? "Night" : "Nights"} Stay
                  </span>
                )}
              </div>
              {isDateFiltered ? (
                <div>
                  <p className="text-xs text-zinc-800 font-medium">
                    Check-in: <strong>{formatHotelDate(checkIn)}</strong>
                    {checkOut && (
                      <>
                        {" "}• Check-out: <strong>{formatHotelDate(checkOut)}</strong>
                      </>
                    )}
                  </p>
                  {pricing?.rateSource === "SPECIAL_PERIOD" && (
                    <span className="inline-block mt-1 px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[10px] font-bold">
                      ⚡ Special Date Period Applied: {pricing.rateDescription}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-zinc-600">
                  Select dates on the Umrah Hotels page to view date-specific pricing. Currently showing standard season tariff.
                </p>
              )}
            </div>

            {/* Price Showcase */}
            <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-lg">
              {hasPrice ? (
                <div>
                  <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider block">
                    <TranslatedMessage namespace="common" messageKey="startingFrom" />
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-zinc-900 tracking-tight">
                      <TranslatedMessage namespace="common" messageKey="sar" /> {hotel.startingPrice}
                    </span>
                    <span className="text-xs text-zinc-500 uppercase font-semibold">/ <TranslatedMessage namespace="common" messageKey="perNight" /></span>
                  </div>

                  {isDateFiltered && (
                    <div className="mt-2 pt-2 border-t border-zinc-200 flex items-center justify-between">
                      <span className="text-xs text-zinc-600 font-semibold">
                        Total for {nights} {nights === 1 ? "Night" : "Nights"}:
                      </span>
                      <span className="text-base font-black text-[#c5a059]">
                        SAR {pricing?.totalPrice}
                      </span>
                    </div>
                  )}

                  <span className="block text-[11px] text-zinc-400 mt-2">
                    {hotel.validity}
                  </span>
                </div>
              ) : (
                <div className="text-center py-2">
                  <span className="text-sm font-bold text-amber-800 block">
                    {pricing?.rateDescription || "Contact for pricing"}
                  </span>
                  <p className="text-xs text-zinc-500 mt-1">
                    Our team will provide current room rates for your pilgrimage dates.
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <FaWhatsapp className="text-lg" />
                <span>Instant WhatsApp Booking</span>
              </a>

              <BookServiceModal
                serviceType="UMRAH_HOTEL"
                itemName={hotel.name}
                currency="SAR"
                totalPrice={pricing?.totalPrice || hotel.startingPrice}
                buttonLabel="Reserve Online Request"
                className="w-full py-3 bg-zinc-900 hover:bg-[#c5a059] text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                whatsappUrl={waLink}
              />
            </div>
          </div>
        </div>

        {/* Room Tariffs Section */}
        <section className="mb-14">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-200">
            <div>
              <span className="text-[11px] font-bold text-[#c5a059] uppercase tracking-widest block">
                Room Types &amp; Nightly Tariffs
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 uppercase tracking-tight">
                Available Accommodation Tariffs
              </h2>
            </div>
            <span className="text-xs font-semibold text-zinc-500 bg-zinc-100 px-3 py-1 rounded">
              {hotel.rooms.length} Room Types
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {hotel.rooms.map((room, idx) => (
              <div
                key={idx}
                className="bg-white border border-zinc-200 rounded-xl p-5 flex flex-col justify-between space-y-4 hover:border-[#c5a059] transition-colors shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-zinc-100 text-zinc-700 rounded">
                      {room.capacity} Guests
                    </span>
                    {room.hasKaabaView && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-amber-50 text-amber-800 rounded border border-amber-200">
                        Kaaba View
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-zinc-900">
                    {room.roomType}
                  </h3>
                  <div className="flex items-center gap-2 mt-2 text-xs text-zinc-500">
                    <FaBed className="text-[#c5a059]" />
                    <span>Dedicated pilgrim accommodation</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-100">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xl font-extrabold text-zinc-900">
                        SAR {room.pricePerNight}
                      </span>
                      <span className="text-[11px] text-zinc-500 font-semibold ml-1">/ Night</span>
                    </div>
                    {isDateFiltered && room.totalPrice && (
                      <span className="text-xs text-zinc-700 font-bold bg-[#faf6ed] px-2 py-1 rounded border border-[#e8dcbf]">
                        SAR {room.totalPrice} ({nights}N)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <ServiceReviewsSection
          serviceType="UMRAH_HOTEL"
          itemSlug={hotel.id}
          itemName={hotel.name}
        />
      </main>

      <Footer />
    </div>
  );
}
