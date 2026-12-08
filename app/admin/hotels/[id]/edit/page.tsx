"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft, FaSave, FaSpinner } from "react-icons/fa";
import ImageUploader from "@/components/admin/ImageUploader";
import ImageGalleryUploader from "@/components/admin/ImageGalleryUploader";
import HotelRoomsAndPricingSection, {
  AdminHotelPricePeriodBlock,
  buildHotelRoomsAndPeriodsFromBlocks,
  mergeRoomsAndPeriodsToBlocks,
} from "@/components/admin/HotelRoomsAndPricingSection";
import { HOTEL_DISTANCE_SUGGESTIONS } from "@/lib/hotelPricing";

export default function AdminEditHotelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [city, setCity] = useState("Makkah");
  const [hotelType, setHotelType] = useState("Economy");
  const [starCategory, setStarCategory] = useState("");
  const [stars, setStars] = useState<number>(5);
  const [distance, setDistance] = useState("");
  const [address, setAddress] = useState("");
  const [startingPrice, setStartingPrice] = useState<number | "">("");
  const [isContactPricing, setIsContactPricing] = useState(false);
  const [priceValidFrom, setPriceValidFrom] = useState("");
  const [priceValidUntil, setPriceValidUntil] = useState("");
  const [image, setImage] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [amenitiesText, setAmenitiesText] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [featured, setFeatured] = useState(false);

  const [pricePeriodBlocks, setPricePeriodBlocks] = useState<AdminHotelPricePeriodBlock[]>([]);

  useEffect(() => {
    fetch(`/api/admin/hotels/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.hotel) {
          const h = data.hotel;
          setName(h.name || "");
          setCity(h.city || "Makkah");
          setHotelType(h.hotelType || "Economy");
          setStarCategory(["Economy", "Executive Economy"].includes(h.category) ? h.category : "");
          setStars(h.stars || 5);
          setDistance(h.distance || "");
          setAddress(h.address || "");
          setStartingPrice(h.startingPrice || 0);
          setIsContactPricing(Boolean(h.isContactPricing));
          setPriceValidFrom(h.priceValidFrom || "");
          setPriceValidUntil(h.priceValidUntil || "");
          setImage(h.image || "");
          setGallery(Array.isArray(h.gallery) ? h.gallery.slice(0, 6) : []);
          setDescription(h.description || "");
          setAmenitiesText(Array.isArray(h.amenities) ? h.amenities.join(", ") : "");
          setIsActive(h.isActive !== undefined ? h.isActive : true);
          setFeatured(Boolean(h.featured));
          setPricePeriodBlocks(
            mergeRoomsAndPeriodsToBlocks(
              Array.isArray(h.rooms) ? h.rooms : [],
              Array.isArray(h.pricePeriods) ? h.pricePeriods : []
            )
          );
        } else {
          setError(data?.error || "Hotel not found");
        }
      })
      .catch((err) => setError(err?.message || "Failed to load hotel"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !image) {
      setError("Please fill in Hotel Name and Upload an Image.");
      return;
    }
    const { rooms, pricePeriods } = buildHotelRoomsAndPeriodsFromBlocks(pricePeriodBlocks);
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
      pricePeriodBlocks.some((b) => b.validFrom && b.validUntil && b.validUntil < b.validFrom)
    ) {
      setError("Valid Until date cannot be earlier than Valid From date in Price Periods.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const amenities = amenitiesText
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean);

      const res = await fetch(`/api/admin/hotels/${id}`, {
        method: "PUT",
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
          rooms: isContactPricing ? undefined : rooms,
          pricePeriods: isContactPricing ? [] : pricePeriods,
          isActive,
          featured,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update hotel");
      }

      router.push("/admin/hotels");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-zinc-400">
        <FaSpinner className="animate-spin text-3xl text-[#c5a059] mx-auto mb-3" />
        <p className="text-xs">Loading hotel details...</p>
      </div>
    );
  }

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
            Edit Hotel: {name || "Hotel"}
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Modify property details, room tariffs, and distance from Haram
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
          {error}
        </div>
      )}

      {/* Main Edit Form */}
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
              <span>Featured Hotel</span>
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
            label="Upload or Replace Hotel Picture"
          />
          <ImageGalleryUploader value={gallery} onChange={setGallery} folder="nexora/hotels" />
        </div>

        {/* Section 3: Dynamic Room Categories & Rate Tariff */}
        {!isContactPricing && (
          <HotelRoomsAndPricingSection
            blocks={pricePeriodBlocks}
            setBlocks={setPricePeriodBlocks}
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
            disabled={saving}
            className="px-6 py-2.5 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <>
                <FaSpinner className="animate-spin text-xs" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <FaSave className="text-xs" />
                <span>Update Hotel Property</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
