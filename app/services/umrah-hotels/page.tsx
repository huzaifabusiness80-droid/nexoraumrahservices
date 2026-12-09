"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EcommerceCardImage from "@/components/EcommerceCardImage";
import TranslatedText from "@/components/TranslatedText";
import { useTranslations } from "next-intl";
import { translateDbTerm } from "@/lib/dbTranslations";
import {
  formatHotelPriceValidity,
  formatHotelDate,
  calculateNights,
  isValidHotelDate,
  HOTEL_DISTANCE_OPTIONS,
  getHotelDistanceBucket,
  getHotelDistanceMeters,
} from "@/lib/hotelPricing";
import {
  FaMapMarkerAlt,
  FaStar,
  FaWifi,
  FaUtensils,
  FaConciergeBell,
  FaBusAlt,
  FaArrowRight,
  FaWhatsapp,
  FaRedoAlt,
  FaSpinner,
  FaCalendarAlt,
  FaClock,
} from "react-icons/fa";

interface HotelRoom {
  id: string;
  roomType: string;
  capacity: number;
  pricePerNight: number;
  totalPrice?: number;
  hasKaabaView: boolean;
}

interface HotelItem {
  id: string;
  name: string;
  slug: string;
  city: string;
  hotelType?: string;
  stars: number;
  distance: string;
  address: string | null;
  startingPrice: number;
  isContactPricing?: boolean;
  priceValidFrom?: string | null;
  priceValidUntil?: string | null;
  image: string;
  gallery: string[];
  description: string;
  amenities: string[];
  featured: boolean;
  rooms: HotelRoom[];
  appliedPricePeriod?: {
    validFrom: string;
    validUntil: string;
    pricePerNight?: number;
    label?: string;
  } | null;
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
  };
}

function getHotelType(hotel: HotelItem): "Economy" | "Standard" | "Deluxe" | "Luxury" {
  if (hotel.hotelType && ["Economy", "Standard", "Deluxe", "Luxury"].includes(hotel.hotelType)) {
    return hotel.hotelType as "Economy" | "Standard" | "Deluxe" | "Luxury";
  }
  const hasPrice = hotel.pricingDetails ? hotel.pricingDetails.hasPrice : !hotel.isContactPricing;
  if (!hasPrice) return "Economy";
  if (hotel.stars >= 5 || hotel.startingPrice >= 500) return "Luxury";
  if (hotel.stars === 4 || hotel.startingPrice >= 250) return "Deluxe";
  if (hotel.startingPrice >= 120) return "Standard";
  return "Economy";
}

export default function UmrahHotelsPage() {
  const targetPhone = "447882749006";

  // Data state
  const [allHotels, setAllHotels] = useState<HotelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter States
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedDistances, setSelectedDistances] = useState<string[]>([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  const [selectedStars, setSelectedStars] = useState<string[]>([]);
  const [starFilterReady, setStarFilterReady] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>("recommended");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const tHotels = useTranslations("hotels");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const tDb = useTranslations("dbTerms");

  // Initialize searchParams on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URL(window.location.href).searchParams;
    const starParam = sp.get("stars");
    if (starParam) {
      const initialStars = starParam
        .split(",")
        .map((v) => v.trim())
        .filter((v) => ["Economy", "Executive Economy", "2", "3", "5"].includes(v));
      if (initialStars.length > 0) setSelectedStars(initialStars);
    }
    const cIn = sp.get("checkIn");
    const cOut = sp.get("checkOut");
    if (cIn && isValidHotelDate(cIn)) setCheckIn(cIn);
    if (cOut && isValidHotelDate(cOut)) setCheckOut(cOut);
    setStarFilterReady(true);
  }, []);

  // Fetch hotels from backend
  const fetchHotels = useCallback(async (inDate: string, outDate: string) => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (inDate) params.set("checkIn", inDate);
      if (outDate) params.set("checkOut", outDate);

      const res = await fetch(`/api/services/hotels${params.size ? `?${params.toString()}` : ""}`);
      const data = await res.json();
      if (data.success) {
        setAllHotels(data.hotels);
      } else {
        setError("Failed to load hotels");
      }
    } catch {
      setError("Failed to load hotels");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch when checkIn or checkOut changes
  useEffect(() => {
    if (!starFilterReady) return;
    fetchHotels(checkIn, checkOut);

    // Sync to URL
    const url = new URL(window.location.href);
    if (checkIn) url.searchParams.set("checkIn", checkIn);
    else url.searchParams.delete("checkIn");

    if (checkOut) url.searchParams.set("checkOut", checkOut);
    else url.searchParams.delete("checkOut");

    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }, [checkIn, checkOut, starFilterReady, fetchHotels]);

  // Sync star rating to URL
  useEffect(() => {
    if (!starFilterReady) return;
    const url = new URL(window.location.href);
    if (selectedStars.length > 0) {
      url.searchParams.set("stars", selectedStars.join(","));
    } else {
      url.searchParams.delete("stars");
    }
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }, [selectedStars, starFilterReady]);

  // Toggle Handlers
  const toggleLocation = (loc: string) => {
    setSelectedLocations((prev) =>
      prev.includes(loc) ? prev.filter((item) => item !== loc) : [...prev, loc]
    );
  };

  const toggleDistance = (bucket: string) => {
    setSelectedDistances((prev) =>
      prev.includes(bucket) ? prev.filter((item) => item !== bucket) : [...prev, bucket]
    );
  };

  const togglePriceRange = (range: string) => {
    setSelectedPriceRanges((prev) =>
      prev.includes(range) ? prev.filter((item) => item !== range) : [...prev, range]
    );
  };

  const toggleStar = (star: string) => {
    setSelectedStars((prev) =>
      prev.includes(star) ? prev.filter((item) => item !== star) : [...prev, star]
    );
  };

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  };

  const clearFilters = () => {
    setSelectedLocations([]);
    setSelectedDistances([]);
    setSelectedPriceRanges([]);
    setSelectedStars([]);
    setSelectedTypes([]);
    setSortBy("recommended");
    setCheckIn("");
    setCheckOut("");
    const url = new URL(window.location.href);
    url.searchParams.delete("stars");
    url.searchParams.delete("checkIn");
    url.searchParams.delete("checkOut");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  };

  const nights = calculateNights(checkIn, checkOut);
  const isDateFiltered = Boolean(checkIn);

  // Base Counts Calculation
  const counts = useMemo(() => {
    const locCounts: Record<string, number> = { Makkah: 0, Madinah: 0 };
    const distanceCounts: Record<string, number> = {
      "under-200": 0,
      "200-500": 0,
      "500-1000": 0,
      "above-1000": 0,
      shuttle: 0,
    };
    const priceCounts: Record<string, number> = {
      "under-100": 0,
      "100-250": 0,
      "250-500": 0,
      "above-500": 0,
    };
    const starCounts: Record<number, number> = {};
    const typeCounts: Record<string, number> = {
      Economy: 0,
      Standard: 0,
      Deluxe: 0,
      Luxury: 0,
    };

    allHotels.forEach((h) => {
      const s = h.stars || 0;
      if (s > 0 && [2, 3, 5].includes(s)) {
        starCounts[s] = (starCounts[s] || 0) + 1;
      }
      const hotelType = getHotelType(h);
      if (typeCounts[hotelType] !== undefined) typeCounts[hotelType]++;

      // Location
      const cityKey = h.city.charAt(0).toUpperCase() + h.city.slice(1).toLowerCase();
      if (locCounts[cityKey] !== undefined) locCounts[cityKey]++;

      // Distance
      const distBucket = getHotelDistanceBucket(h.distance);
      if (distBucket && distanceCounts[distBucket] !== undefined) {
        distanceCounts[distBucket]++;
      }

      // Price
      const hasPrice = h.pricingDetails ? h.pricingDetails.hasPrice : !h.isContactPricing && h.startingPrice > 0;
      if (!hasPrice) return;

      const price = h.startingPrice;
      if (price < 100) priceCounts["under-100"]++;
      else if (price <= 250) priceCounts["100-250"]++;
      else if (price <= 500) priceCounts["250-500"]++;
      else priceCounts["above-500"]++;
    });

    return { locCounts, distanceCounts, priceCounts, starCounts, typeCounts };
  }, [allHotels]);

  // Filtered & Sorted Hotel List
  const filteredHotels = useMemo(() => {
    let list = [...allHotels];

    // Filter by Location
    if (selectedLocations.length > 0) {
      list = list.filter((h) => {
        const cityNorm = h.city.charAt(0).toUpperCase() + h.city.slice(1).toLowerCase();
        return selectedLocations.includes(cityNorm);
      });
    }

    // Filter by Distance
    if (selectedDistances.length > 0) {
      list = list.filter((h) => {
        const bucket = getHotelDistanceBucket(h.distance);
        return bucket !== null && selectedDistances.includes(bucket);
      });
    }

    // Filter by Price Range
    if (selectedPriceRanges.length > 0) {
      list = list.filter((h) => {
        const hasPrice = h.pricingDetails ? h.pricingDetails.hasPrice : !h.isContactPricing && h.startingPrice > 0;
        if (!hasPrice) return false;
        const price = h.startingPrice;
        return selectedPriceRanges.some((range) => {
          if (range === "under-100") return price < 100;
          if (range === "100-250") return price >= 100 && price <= 250;
          if (range === "250-500") return price > 250 && price <= 500;
          if (range === "above-500") return price > 500;
          return false;
        });
      });
    }

    // Filter by Star Rating
    if (selectedStars.length > 0) {
      list = list.filter((h) =>
        selectedStars.some((filter) => {
          if (filter === "Economy") return (h.stars || 0) === 2;
          if (filter === "Executive Economy") return (h.stars || 0) === 3;
          return String(h.stars || 0) === filter;
        })
      );
    }

    // Filter by Hotel Type
    if (selectedTypes.length > 0) {
      list = list.filter((h) => selectedTypes.includes(getHotelType(h)));
    }

    // Sorting
    if (sortBy === "price-asc") {
      list.sort((a, b) => {
        const aHasPrice = a.pricingDetails ? a.pricingDetails.hasPrice : !a.isContactPricing;
        const bHasPrice = b.pricingDetails ? b.pricingDetails.hasPrice : !b.isContactPricing;
        if (aHasPrice !== bHasPrice) return aHasPrice ? -1 : 1;
        return a.startingPrice - b.startingPrice;
      });
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => {
        const aHasPrice = a.pricingDetails ? a.pricingDetails.hasPrice : !a.isContactPricing;
        const bHasPrice = b.pricingDetails ? b.pricingDetails.hasPrice : !b.isContactPricing;
        if (aHasPrice !== bHasPrice) return aHasPrice ? -1 : 1;
        return b.startingPrice - a.startingPrice;
      });
    } else if (sortBy === "stars-desc") {
      list.sort((a, b) => (b.stars || 3) - (a.stars || 3));
    } else if (sortBy === "distance") {
      list.sort((a, b) => {
        return getHotelDistanceMeters(a.distance) - getHotelDistanceMeters(b.distance);
      });
    }

    return list;
  }, [allHotels, selectedLocations, selectedDistances, selectedPriceRanges, selectedStars, selectedTypes, sortBy]);

  return (
    <div className="min-h-screen bg-[#fcfdfd] text-zinc-900 flex flex-col font-sans">
      <Header />

      {/* Official Hero Banner */}
      <section className="relative w-full bg-zinc-950 py-16 sm:py-20 border-b border-zinc-800">
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <Image
            src="/images/hero/slide-1.jpg"
            alt="Makkah & Madinah Hotels"
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
          />
        </div>
        <div className="relative z-10 max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block px-4 py-1.5 bg-[#c5a059] text-black text-xs font-bold uppercase tracking-widest mb-3">
            {tNav("hotels")}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight uppercase mb-3">
            {tHotels("pageTitle")}
          </h1>
          <p className="text-zinc-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {tHotels("pageSubtitle")}
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-[1560px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1">
        
        {/* CHECK-IN & CHECK-OUT DATE FILTER BAR */}
        <div className="mb-6 bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3.5">
            {/* Check-in */}
            <div className="flex-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                <FaCalendarAlt className="text-[#b58e45] text-xs" />
                <span>{tHotels("checkIn")}</span>
              </label>
              <input
                type="date"
                value={checkIn}
                max={checkOut || undefined}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-[#b58e45] transition-colors bg-white"
              />
            </div>

            {/* Check-out */}
            <div className="flex-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                <FaCalendarAlt className="text-[#b58e45] text-xs" />
                <span>{tHotels("checkOut")}</span>
              </label>
              <input
                type="date"
                value={checkOut}
                min={checkIn || undefined}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-[#b58e45] transition-colors bg-white"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchHotels(checkIn, checkOut)}
                className="flex-1 sm:flex-initial px-6 py-2.5 bg-zinc-900 dark:bg-[#c5a059] hover:bg-[#c5a059] text-white dark:text-black text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                {tCommon("apply")}
              </button>
              {(checkIn || checkOut) && (
                <button
                  type="button"
                  onClick={() => {
                    setCheckIn("");
                    setCheckOut("");
                  }}
                  className="px-3.5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  title="Clear dates"
                >
                  <FaRedoAlt className="text-xs" />
                </button>
              )}
            </div>
          </div>

          {/* Active Date Banner */}
          {isDateFiltered && (
            <div className="bg-[#faf6ed] border border-[#e8dcbf] text-[#866526] rounded-lg px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FaClock className="text-[#c5a059] shrink-0" />
                <span>
                  Showing active hotel rates for <strong>{formatHotelDate(checkIn)}</strong>
                  {checkOut && (
                    <>
                      {" "}to <strong>{formatHotelDate(checkOut)}</strong>
                    </>
                  )}{" "}
                  (<strong>{nights} {nights === 1 ? "Night" : "Nights"} Stay</strong>). Special date-based periods configured in admin are automatically applied.
                </span>
              </div>
              <span className="font-bold text-[11px] bg-white/70 px-2 py-0.5 rounded border border-[#e8dcbf]">
                {nights} {nights === 1 ? "Night" : "Nights"}
              </span>
            </div>
          )}
        </div>

        {/* Loading / Error States */}
        {loading ? (
          <div className="py-24 text-center">
            <FaSpinner className="animate-spin text-[#c5a059] text-3xl mx-auto mb-3" />
            <p className="text-zinc-500 text-xs uppercase tracking-widest font-semibold">
              Loading Hotels &amp; Calculating Rates...
            </p>
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <p className="text-red-500 text-sm mb-4">{error}</p>
            <button
              onClick={() => fetchHotels(checkIn, checkOut)}
              className="px-6 py-2.5 bg-[#c5a059] text-white text-xs font-bold uppercase tracking-widest rounded-lg cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start relative">
            
            {/* Mobile Filter Toggle Button */}
            <div className="w-full lg:hidden flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-2xs">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="flex-1 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-900 cursor-pointer"
              >
                <span>{mobileFiltersOpen ? tHotels("hideMobileFilters") : tHotels("showMobileFilters")}</span>
                <span className="text-[#b58e45]">
                  {mobileFiltersOpen ? "−" : "+"}
                </span>
              </button>
            </div>

            {/* LEFT SIDEBAR: Sticky Filters */}
            <aside className={`${mobileFiltersOpen ? "block" : "hidden"} lg:block w-full lg:w-64 xl:w-72 shrink-0 lg:sticky lg:top-24 self-start bg-white border border-gray-200/90 rounded-xl p-5 shadow-xs space-y-4`}>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                  {tHotels("showMobileFilters")}
                </h2>
                <button
                  onClick={clearFilters}
                  className="text-xs text-[#b58e45] hover:underline font-semibold cursor-pointer"
                >
                  {tCommon("resetAll")}
                </button>
              </div>

              {/* Location Filter */}
              <div>
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider block mb-2.5">
                  {tHotels("cityFilter")}
                </span>
                <div className="space-y-2">
                  {Object.entries(counts.locCounts).map(([loc, count]) => (
                    <label key={loc} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-600 hover:text-gray-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedLocations.includes(loc)}
                        onChange={() => toggleLocation(loc)}
                        className="w-4 h-4 rounded border-gray-300 text-[#b58e45] accent-[#b58e45] cursor-pointer"
                      />
                      <span>{translateDbTerm(tDb, loc)} ({count})</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Distance Filter */}
              <div className="pt-3 border-t border-gray-100">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider block mb-2.5">
                  {tHotels("distanceFilter")}
                </span>
                <div className="space-y-2">
                  {HOTEL_DISTANCE_OPTIONS.map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-600 hover:text-gray-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedDistances.includes(opt.key)}
                        onChange={() => toggleDistance(opt.key)}
                        className="w-4 h-4 rounded border-gray-300 text-[#b58e45] accent-[#b58e45] cursor-pointer"
                      />
                      <span>{opt.label} ({counts.distanceCounts[opt.key] || 0})</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="pt-3 border-t border-gray-100">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider block mb-2.5">
                  Price / Night
                </span>
                <div className="space-y-2">
                  {[
                    { key: "under-100", label: "Under SAR 100" },
                    { key: "100-250", label: "SAR 100 - 250" },
                    { key: "250-500", label: "SAR 250 - 500" },
                    { key: "above-500", label: "Above SAR 500" },
                  ].map((r) => (
                    <label key={r.key} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-600 hover:text-gray-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPriceRanges.includes(r.key)}
                        onChange={() => togglePriceRange(r.key)}
                        className="w-4 h-4 rounded border-gray-300 text-[#b58e45] accent-[#b58e45] cursor-pointer"
                      />
                      <span>{r.label} ({counts.priceCounts[r.key]})</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Star Rating */}
              <div className="pt-3 border-t border-gray-100">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider block mb-2.5">
                  Star Rating
                </span>
                <div className="space-y-2">
                  {[
                    { value: "Economy", label: "Economy" },
                    { value: "Executive Economy", label: "Executive Economy" },
                    { value: "2", label: "2 Star" },
                    { value: "3", label: "3 Star" },
                    { value: "5", label: "5 Star" },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-600 hover:text-gray-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedStars.includes(option.value)}
                        onChange={() => toggleStar(option.value)}
                        className="w-4 h-4 rounded border-gray-300 text-[#b58e45] accent-[#b58e45] cursor-pointer"
                      />
                      {["2", "3", "5"].includes(option.value) ? (
                        <span>{option.label} ({counts.starCounts[Number(option.value)] || 0})</span>
                      ) : (
                        <span>{option.label}</span>
                      )}
                    </label>
                  ))}
                </div>
              </div>

              {/* Hotel Type */}
              <div className="pt-3 border-t border-gray-100">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider block mb-2.5">
                  Category
                </span>
                <div className="space-y-2">
                  {["Economy", "Standard", "Deluxe", "Luxury"].map((type) => (
                    <label key={type} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-600 hover:text-gray-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(type)}
                        onChange={() => toggleType(type)}
                        className="w-4 h-4 rounded border-gray-300 text-[#b58e45] accent-[#b58e45] cursor-pointer"
                      />
                      <span>{type} ({counts.typeCounts[type] || 0})</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Reset button */}
              <div className="pt-3 border-t border-gray-100">
                <button
                  onClick={clearFilters}
                  className="w-full py-2 px-3 border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs sm:text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <FaRedoAlt className="text-xs text-gray-400" /> {tCommon("resetAll")}
                </button>
              </div>
            </aside>

            {/* RIGHT COLUMN: Hotel Cards */}
            <section className="flex-1 w-full min-w-0">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100 gap-4">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  {tHotels("hotelsFound", { count: filteredHotels.length })}
                </h2>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 font-medium hidden sm:inline">
                    {tCommon("sortBy")}:
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white border border-gray-200 text-gray-700 text-xs sm:text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#b58e45] cursor-pointer shadow-2xs"
                  >
                    <option value="recommended">{tCommon("recommended")}</option>
                    <option value="price-asc">{tCommon("priceLowHigh")}</option>
                    <option value="price-desc">{tCommon("priceHighLow")}</option>
                    <option value="stars-desc">{tHotels("starFilter")}</option>
                    <option value="distance">{tHotels("distanceFilter")}</option>
                  </select>
                </div>
              </div>

              {/* Hotel Cards List */}
              {filteredHotels.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
                  <p className="text-gray-500 text-sm">{tHotels("noHotelsFound")}</p>
                  <button
                    onClick={clearFilters}
                    className="mt-4 px-4 py-2 bg-[#b58e45] text-white text-xs font-semibold rounded-lg hover:bg-[#9f7932] transition cursor-pointer"
                  >
                    {tCommon("resetAll")}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredHotels.map((hotel) => {
                    const pricing = hotel.pricingDetails;
                    const hasPrice = pricing ? pricing.hasPrice : !hotel.isContactPricing && hotel.startingPrice > 0;
                    const price = hotel.startingPrice;
                    const unit = hotel.rooms && hotel.rooms.length > 0 ? "Per Room / Night" : "Per Night";
                    const priceValidity = formatHotelPriceValidity(hotel.priceValidFrom, hotel.priceValidUntil);
                    
                    const queryParams = new URLSearchParams();
                    if (checkIn) queryParams.set("checkIn", checkIn);
                    if (checkOut) queryParams.set("checkOut", checkOut);
                    const detailUrl = `/hotels/${hotel.slug}${queryParams.size ? `?${queryParams.toString()}` : ""}`;

                    const cityDisplay = hotel.city.charAt(0).toUpperCase() + hotel.city.slice(1);
                    const mapQuery = [hotel.name, hotel.address, cityDisplay].filter(Boolean).join(", ");
                    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`;

                    // WhatsApp link with exact dates and calculated total price
                    const dateInfoText = isDateFiltered
                      ? ` for ${nights} nights (Check-in: ${formatHotelDate(checkIn)}${checkOut ? `, Check-out: ${formatHotelDate(checkOut)}` : ""})`
                      : "";
                    const priceInfoText = hasPrice
                      ? `. Calculated Rate: SAR ${price} / night${isDateFiltered ? ` (Total: SAR ${price * nights})` : ""}`
                      : "";
                    const hotelWaText = encodeURIComponent(
                      `Salam Nexora Umrah Services, I would like to ${hasPrice ? "book" : "get a price quote for"} "${hotel.name}" in ${cityDisplay} (${hotel.distance})${dateInfoText}${priceInfoText}. Please confirm room availability.`
                    );
                    const hotelWaLink = `https://wa.me/${targetPhone}?text=${hotelWaText}`;

                    return (
                      <article
                        key={hotel.id}
                        className="bg-white border border-gray-200/90 hover:border-[#c5a059]/60 rounded-2xl p-5 sm:p-7 flex flex-col md:flex-row gap-6 lg:gap-8 items-stretch shadow-xs hover:shadow-xl transition-all duration-200"
                      >
                        {/* Image with E-Commerce Full-Page Hover/Click Lightbox */}
                        <EcommerceCardImage
                          src={hotel.image}
                          gallery={hotel.gallery}
                          alt={hotel.name}
                          href={detailUrl}
                          className="w-full md:w-[380px] lg:w-[430px] xl:w-[460px] h-72 md:h-auto md:min-h-[300px]"
                          sizes="(max-width: 768px) 100vw, 460px"
                        >
                          <span className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-xs text-white text-xs font-semibold px-2.5 py-1 rounded flex items-center gap-1.5 shadow-xs z-10">
                            <FaMapMarkerAlt className="text-white text-[10px]" />
                            {cityDisplay}
                          </span>
                        </EcommerceCardImage>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                          <div>
                            <Link href={detailUrl} className="group">
                              <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-[#b58e45] transition-colors leading-snug">
                                {hotel.name}
                              </h3>
                            </Link>

                            <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-500 font-medium">
                              <div className="flex items-center text-amber-400 text-xs sm:text-sm gap-0.5">
                                {[...Array(hotel.stars || 4)].map((_, i) => (
                                  <FaStar key={i} />
                                ))}
                              </div>
                              <span>{hotel.stars || 4} Star</span>
                              <span>•</span>
                              <span>{cityDisplay}</span>
                              {hotel.distance && (
                                <>
                                  <span>•</span>
                                  <span className="text-gray-600">{hotel.distance} from Haram</span>
                                </>
                              )}
                            </div>

                            {hotel.address && (
                              <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 mt-2 text-xs font-medium text-[#9b762c] hover:underline"
                              >
                                <FaMapMarkerAlt className="shrink-0" />
                                <span>{hotel.address}</span>
                              </a>
                            )}

                            <p className="text-xs sm:text-sm text-gray-500 mt-2.5 line-clamp-2 leading-relaxed">
                              <TranslatedText text={hotel.description} />
                            </p>
                          </div>

                          {/* Amenities */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 pt-3 border-t border-gray-100 text-xs text-gray-600">
                            {hotel.amenities.slice(0, 4).map((amenity, i) => (
                              <div key={i} className="flex items-center gap-1.5">
                                {amenity.toLowerCase().includes("wifi") ? (
                                  <FaWifi className="text-gray-400 text-xs" />
                                ) : amenity.toLowerCase().includes("restaurant") || amenity.toLowerCase().includes("breakfast") ? (
                                  <FaUtensils className="text-gray-400 text-xs" />
                                ) : amenity.toLowerCase().includes("shuttle") ? (
                                  <FaBusAlt className="text-gray-400 text-xs" />
                                ) : (
                                  <FaConciergeBell className="text-gray-400 text-xs" />
                                )}
                                <span>{amenity}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Pricing & CTA */}
                        <div className="w-full md:w-52 lg:w-56 flex flex-col justify-between items-start md:items-end border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-5 shrink-0 text-left md:text-right">
                          <div>
                            {hasPrice ? (
                              <>
                                <span className="text-xs text-gray-400 font-medium block">
                                  {isDateFiltered ? tHotels("totalForStay", { nights }) : tCommon("startingFrom")}
                                </span>
                                <div className="text-xl sm:text-2xl font-black text-gray-900 mt-0.5 tracking-tight">
                                  <span className="text-sm font-bold text-gray-600 mr-1">{tCommon("sar")}</span>
                                  {price}
                                </div>
                                <span className="text-[11px] text-gray-400 font-medium block mt-0.5">
                                  {tCommon("perNight")}
                                </span>

                                {/* Total Price for N nights */}
                                {isDateFiltered && (
                                  <div className="mt-1.5 p-1.5 bg-[#faf6ed] rounded border border-[#e8dcbf] text-right">
                                    <span className="block text-[10px] text-[#866526] font-bold uppercase tracking-wider">
                                      Total for {nights} {nights === 1 ? "Night" : "Nights"}
                                    </span>
                                    <span className="text-sm font-extrabold text-zinc-900">
                                      SAR {price * nights}
                                    </span>
                                  </div>
                                )}

                                {/* Period or Validity Badge */}
                                {pricing?.rateSource === "SPECIAL_PERIOD" ? (
                                  <span className="inline-block mt-1 px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[10px] font-bold">
                                    ⚡ Special Date Rate Applied
                                  </span>
                                ) : priceValidity ? (
                                  <span className="text-[10px] text-gray-400 font-medium block mt-1">
                                    Valid {priceValidity}
                                  </span>
                                ) : null}
                              </>
                            ) : (
                              <div>
                                <span className="text-sm font-bold text-[#9b762c] block">
                                  {pricing?.rateDescription || "Contact for pricing"}
                                </span>
                                {isDateFiltered && !pricing?.isValidForDates && (
                                  <span className="text-[10px] text-red-500 font-medium block mt-1">
                                    No published rate for chosen dates
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="w-full space-y-2 mt-4 md:mt-0">
                            <Link
                              href={detailUrl}
                              className="w-full py-2 px-3 bg-[#b58e45] hover:bg-[#9f7932] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>{tCommon("viewDetails")}</span>
                              <FaArrowRight className="text-xs" />
                            </Link>
                            <a
                              href={hotelWaLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2 px-3 bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 text-gray-700 text-xs sm:text-sm font-semibold rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <FaWhatsapp className="text-[#25D366] text-base" />
                              <span>{tCommon("bookOnWhatsapp")}</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
