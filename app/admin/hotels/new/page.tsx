"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft, FaSave, FaSpinner } from "react-icons/fa";
import ImageUploader from "@/components/admin/ImageUploader";
import ImageGalleryUploader from "@/components/admin/ImageGalleryUploader";
import HotelRoomsAndPricingSection, {
  AdminHotelUnifiedRow,
  buildHotelRoomsAndPeriods,
} from "@/components/admin/HotelRoomsAndPricingSection";
import { HOTEL_DISTANCE_SUGGESTIONS } from "@/lib/hotelPricing";

export default function AdminNewHotelPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [city, setCity] = useState("Makkah");
  const [hotelType, setHotelType] = useState("Economy");
  const [starCategory, setStarCategory] = useState("");
  const [stars, setStars] = useState<number>(5);
  const [distance, setDistance] = useState("Clock Tower, Direct Haram Access");
  const [address, setAddress] = useState("");
  const [startingPrice, setStartingPrice] = useState<number | "">(450);
  const [isContactPricing, setIsContactPricing] = useState(false);
  const [priceValidFrom, setPriceValidFrom] = useState("");
  const [priceValidUntil, setPriceValidUntil] = useState("");
  const [image, setImage] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [amenitiesText, setAmenitiesText] = useState(
    "Haram View, Direct Elevator Access, Free High-Speed WiFi, Buffet Breakfast, 24/7 Room Service"
  );
  const [isActive, setIsActive] = useState(true);
  const [featured, setFeatured] = useState(false);

  // Dynamic Room Tariffs & Date-Based Pricing (unified)
  const [roomRows, setRoomRows] = useState<AdminHotelUnifiedRow[]>([
    { validFrom: "", validUntil: "", roomType: "Double Room (City View)", capacity: 2, pricePerNight: 450, hasKaabaView: false },
    { validFrom: "", validUntil: "", roomType: "Triple Room", capacity: 3, pricePerNight: 550, hasKaabaView: false },
    { validFrom: "", validUntil: "", roomType: "Quad Room", capacity: 4, pricePerNight: 650, hasKaabaView: false },
    { validFrom: "", validUntil: "", roomType: "Kaaba View Executive Suite", capacity: 2, pricePerNight: 950, hasKaabaView: true },
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !image) {
      setError("Please fill in Hotel Name and Upload an Image.");
      return;
    }
    const { rooms, pricePeriods } = buildHotelRoomsAndPeriods(roomRows);
    const hasRoomPrice = rooms.some((r) => Number(r.pricePerNight) > 0) || pricePeriods.length > 0;
    if (!isContactPricing && !startingPrice && !hasRoomPrice) {
      setError("Please enter a starting rate or configure room tariffs, or choose Contact for pricing.");
      return;
    }
    if (!isContactPricing && priceValidFrom && priceValidUntil && priceValidUntil < priceValidFrom) {
      setError("Price Valid Until date cannot be earlier than Price Valid From date.");
      return;
    }
    if (
      !isContactPricing &&
      roomRows.some((r) => r.validFrom && r.validUntil && r.validUntil < r.validFrom)
    ) {
      setError("End Date cannot be earlier than Start Date in Room Categories.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const amenities = amenitiesText
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          city,
          hotelType,
          category: starCategory,
          stars: Number(stars),
          distance,
          address,
          startingPrice: isContactPricing ? 0 : Number(startingPrice),
          isContactPricing,
          priceValidFrom: isContactPricing ? null : priceValidFrom,
          priceValidUntil: isContactPricing ? null : priceValidUntil,
          image,
          gallery,
          description,
          amenities,
          rooms: isContactPricing ? [] : rooms,
          pricePeriods: isContactPricing ? [] : pricePeriods,
          isActive,
          featured,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create hotel");
      }

      router.push("/admin/hotels");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">

      {/* Top Header */}
      <div className="flex items-center justify-between pb-6 border-b border-zinc-200">
        <div>
          <Link
            href="/admin/hotels"
            className="text-xs text-zinc-400 hover:text-zinc-600 flex items-center gap-1 mb-1 transition-colors"
          >
            <FaArrowLeft className="text-[10px]" />
            <span>Back to Umrah Hotels</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 uppercase tracking-wider">
            Add New Hotel Property
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Configure hotel accommodation, room tariffs, and distance from Haram in SAR
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
          {error}
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-8">

        {/* Section 1: Property Details */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-7 space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-900 border-b border-zinc-100 pb-3">
            1. Hotel Overview
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                Hotel Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Swissotel Al Maqam Makkah"
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                City Destination *
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059] cursor-pointer"
              >
                <option value="Makkah">Makkah Al-Mukarramah</option>
                <option value="Madinah">Madinah Al-Munawwarah</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                Star Rating
              </label>
              <select
                value={starCategory || String(stars)}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "Economy") {
                    setStarCategory("Economy");
                    setStars(2);
                  } else if (value === "Executive Economy") {
                    setStarCategory("Executive Economy");
                    setStars(3);
                  } else {
                    setStarCategory("");
                    setStars(Number(value));
                  }
                }}
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059] cursor-pointer"
              >
                <option value="Economy">Economy</option>
                <option value="Executive Economy">Executive Economy</option>
                <option value={2}>2 Star</option>
                <option value={3}>3 Star</option>
                <option value={5}>5 Star</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                Hotel Type
              </label>
              <select
                value={hotelType}
                onChange={(e) => setHotelType(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059] cursor-pointer"
              >
                <option value="Economy">Economy</option>
                <option value="Standard">Standard</option>
                <option value="Deluxe">Deluxe</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                Distance / Proximity to Haram *
              </label>
              <input
                type="text"
                required
                list="hotel-distance-suggestions"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                placeholder="e.g. 100 Meter, 500 Meter, or 24/7 Free Haram Shuttle"
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
              />
              <datalist id="hotel-distance-suggestions">
                {HOTEL_DISTANCE_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <div className="sm:col-span-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isContactPricing}
                  onChange={(e) => setIsContactPricing(e.target.checked)}
                  className="mt-0.5 rounded border-zinc-300 text-[#c5a059] focus:ring-0"
                />
                <span>
                  <span className="block text-xs font-bold text-zinc-800">Contact for pricing</span>
                  <span className="block text-xs text-zinc-500 mt-1">
                    Use this when rates are not available. Customers will see no room prices and can request a quote.
                  </span>
                </span>
              </label>
            </div>

            {!isContactPricing && (
              <>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    Starting Rate (SAR / Night) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={startingPrice}
                    onChange={(e) => setStartingPrice(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="e.g. 350"
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    Price Valid From (Optional)
                  </label>
                  <input
                    type="date"
                    value={priceValidFrom}
                    max={priceValidUntil || undefined}
                    onChange={(e) => setPriceValidFrom(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    Price Valid Until (Optional)
                  </label>
                  <input
                    type="date"
                    value={priceValidUntil}
                    min={priceValidFrom || undefined}
                    onChange={(e) => setPriceValidUntil(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                Hotel Location / Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Abraj Al Bait, Makkah, Saudi Arabia"
                className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
              Amenities &amp; Features (Comma-separated)
            </label>
            <input
              type="text"
              value={amenitiesText}
              onChange={(e) => setAmenitiesText(e.target.value)}
              placeholder="e.g. Haram View, Free WiFi, Breakfast Included, Shuttle"
              className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Hotel details, elevator proximity, shuttle timings, and pilgrimage advantages..."
              className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-zinc-300 text-[#c5a059] focus:ring-0"
              />
              <span>Active (Visible on public hotel directory)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-700">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="rounded border-zinc-300 text-[#c5a059] focus:ring-0"
              />
              <span>Featured Hotel (Showcase on homepage)</span>
            </label>
          </div>
        </div>

        {/* Section 2: Cloudinary Image Upload */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-7 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-900 border-b border-zinc-100 pb-3">
            2. Hotel Photo (Cloudinary Upload)
          </h2>
          <ImageUploader
            value={image}
            onChange={(url) => setImage(url)}
            folder="nexora/hotels"
            label="Upload Main Hotel Photo *"
          />
          <ImageGalleryUploader value={gallery} onChange={setGallery} folder="nexora/hotels" />
        </div>

        {/* Section 3: Unified Room Categories & Nightly Tariffs */}
        {!isContactPricing && (
          <HotelRoomsAndPricingSection
            rows={roomRows}
            setRows={setRoomRows}
          />
        )}

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200">
          <Link
            href="/admin/hotels"
            className="px-5 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <FaSpinner className="animate-spin text-xs" />
                <span>Saving Hotel...</span>
              </>
            ) : (
              <>
                <FaSave className="text-xs" />
                <span>Save Hotel Property</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
