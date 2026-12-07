"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSpinner,
  FaArrowLeft,
  FaCheck,
  FaTimes,
  FaStar,
  FaCalendarAlt,
  FaSearch,
  FaRedoAlt,
  FaClock,
} from "react-icons/fa";
import {
  formatHotelPriceValidity,
  formatHotelDate,
  calculateNights,
  HOTEL_DISTANCE_OPTIONS,
  getHotelDistanceBucket,
} from "@/lib/hotelPricing";

export default function AdminHotelsListPage() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [distanceFilter, setDistanceFilter] = useState("ALL");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  const fetchHotels = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (cityFilter && cityFilter !== "ALL") params.set("city", cityFilter);
    if (search.trim()) params.set("search", search.trim());
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);

    fetch(`/api/admin/hotels?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) setHotels(data.hotels);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [cityFilter, search, checkIn, checkOut]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete hotel "${name}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/hotels/${id}`, { method: "DELETE" });
      if (res.ok) {
        setHotels((prev) => prev.filter((h) => h.id !== id));
      } else {
        alert("Failed to delete hotel");
      }
    } catch {
      alert("Error deleting hotel");
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setCityFilter("ALL");
    setDistanceFilter("ALL");
    setCheckIn("");
    setCheckOut("");
  };

  const displayedHotels =
    distanceFilter === "ALL"
      ? hotels
      : hotels.filter((h) => getHotelDistanceBucket(h.distance) === distanceFilter);

  const nights = calculateNights(checkIn, checkOut);
  const isDateFiltered = Boolean(checkIn);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin"
              className="text-xs text-zinc-400 hover:text-zinc-600 flex items-center gap-1 transition-colors"
            >
              <FaArrowLeft className="text-[10px]" />
              <span>Dashboard</span>
            </Link>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 uppercase tracking-wider">
            Umrah Hotels (Makkah &amp; Madinah)
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Manage verified seasonal accommodations, room tariffs, and date-based price periods
          </p>
        </div>

        <Link
          href="/admin/hotels/new"
          className="px-5 py-2.5 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto shadow-2xs"
        >
          <FaPlus className="text-xs" />
          <span>Add New Hotel</span>
        </Link>
      </div>

      {/* Date & Search Filter Bar */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between pb-2.5 border-b border-zinc-100">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-800">
            <FaCalendarAlt className="text-[#c5a059]" />
            <span>Date &amp; Destination Filter (Live Rate Verification)</span>
          </div>
          {(search || cityFilter !== "ALL" || distanceFilter !== "ALL" || checkIn || checkOut) && (
            <button
              onClick={handleClearFilters}
              className="text-xs text-zinc-400 hover:text-zinc-700 flex items-center gap-1 transition-colors font-medium cursor-pointer"
            >
              <FaRedoAlt className="text-[10px]" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Check-in Date */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
              Check-in Date
            </label>
            <input
              type="date"
              value={checkIn}
              max={checkOut || undefined}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          {/* Check-out Date */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
              Check-out Date
            </label>
            <input
              type="date"
              value={checkOut}
              min={checkIn || undefined}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          {/* City Filter */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
              City
            </label>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059] cursor-pointer"
            >
              <option value="ALL">All Cities</option>
              <option value="Makkah">Makkah Al-Mukarramah</option>
              <option value="Madinah">Madinah Al-Munawwarah</option>
            </select>
          </div>

          {/* Distance Filter */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
              Distance
            </label>
            <select
              value={distanceFilter}
              onChange={(e) => setDistanceFilter(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059] cursor-pointer"
            >
              <option value="ALL">All Distances</option>
              {HOTEL_DISTANCE_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Search by Name */}
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
              Search Hotel / Proximity
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. Swissotel, Clock Tower, Haram"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
              />
              <FaSearch className="absolute left-2.5 top-2.5 text-zinc-400 text-xs" />
            </div>
          </div>
        </div>

        {/* Live Filter Summary Alert */}
        {isDateFiltered && (
          <div className="bg-[#faf6ed] border border-[#e8dcbf] text-[#866526] rounded-lg p-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FaClock className="text-[#c5a059] shrink-0" />
              <span>
                Testing rates for <strong>{formatHotelDate(checkIn)}</strong>
                {checkOut && (
                  <>
                    {" "}
                    to <strong>{formatHotelDate(checkOut)}</strong>
                  </>
                )}{" "}
                ({nights} {nights === 1 ? "Night" : "Nights"}). Table rates reflect the exact rates customers will see for these dates.
              </span>
            </div>
            <span className="text-[11px] font-bold bg-white/70 px-2 py-0.5 rounded border border-[#e8dcbf]">
              {hotels.length} Properties Analyzed
            </span>
          </div>
        )}
      </div>

      {/* Hotels Table Card */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-2xs">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-zinc-400">
            <FaSpinner className="animate-spin text-2xl text-[#c5a059] mb-2" />
            <span className="text-xs">Loading hotels &amp; computing rates...</span>
          </div>
        ) : displayedHotels.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 uppercase tracking-wider text-[10px] border-b border-zinc-200">
                <tr>
                  <th className="py-3.5 px-4">Hotel Property</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4">Distance from Haram</th>
                  <th className="py-3.5 px-4">
                    {isDateFiltered ? "Rate for Selected Dates" : "Base Starting Rate"}
                  </th>
                  <th className="py-3.5 px-4">Configured Periods</th>
                  <th className="py-3.5 px-4">Room Types</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {displayedHotels.map((hotel) => {
                  const pricing = hotel.pricingDetails;
                  const hasPrice = pricing?.hasPrice;
                  const price = pricing?.effectiveStartingPrice || hotel.startingPrice;
                  const priceValidity = formatHotelPriceValidity(
                    hotel.priceValidFrom,
                    hotel.priceValidUntil
                  );
                  const periodsCount = Array.isArray(hotel.pricePeriods) ? hotel.pricePeriods.length : 0;

                  return (
                    <tr key={hotel.id} className="hover:bg-zinc-50/65 transition-colors">
                      {/* 1. Hotel Property */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-10 rounded border border-zinc-200 overflow-hidden relative bg-zinc-100 shrink-0">
                            {hotel.image ? (
                              <Image
                                src={hotel.image}
                                alt={hotel.name}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-400">
                                No Pic
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-zinc-900 text-sm flex items-center gap-1.5">
                              <span>{hotel.name}</span>
                              <span className="inline-flex items-center text-[#c5a059] text-[10px]">
                                {hotel.stars} <FaStar className="text-[9px] ml-0.5" />
                              </span>
                            </p>
                            <p className="text-[11px] text-zinc-400">{hotel.slug}</p>
                          </div>
                        </div>
                      </td>

                      {/* 2. City */}
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                            hotel.city?.toLowerCase() === "makkah"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {hotel.city}
                        </span>
                      </td>

                      {/* 3. Distance */}
                      <td className="py-3 px-4 text-zinc-700 font-medium">
                        {hotel.distance || "Near Haram"}
                      </td>

                      {/* 4. Starting Rate / Date-Resolved Rate */}
                      <td className="py-3 px-4">
                        {!hasPrice ? (
                          <div>
                            <span className="font-semibold text-amber-700 text-xs">
                              {pricing?.rateDescription || "Contact for pricing"}
                            </span>
                            {!pricing?.isValidForDates && isDateFiltered && (
                              <span className="block text-[10px] text-red-600 mt-0.5 font-medium">
                                No active rate for chosen dates
                              </span>
                            )}
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-baseline gap-1">
                              <span className="font-bold text-zinc-900 text-sm">{price}</span>
                              <span className="text-[10px] text-[#c5a059] font-bold">SAR / Night</span>
                            </div>

                            {/* Total for N nights if date filtered */}
                            {isDateFiltered && (
                              <div className="text-[11px] text-zinc-600 font-medium mt-0.5">
                                Total: <strong className="text-zinc-900">SAR {pricing.totalPrice}</strong> ({nights} {nights === 1 ? "night" : "nights"})
                              </div>
                            )}

                            {/* Period description tag */}
                            {pricing?.rateSource === "SPECIAL_PERIOD" ? (
                              <span className="inline-block mt-1 px-1.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[10px] font-bold">
                                ⚡ Special Period Applied
                              </span>
                            ) : priceValidity ? (
                              <span className="block text-[10px] text-zinc-400 mt-0.5">
                                Valid: {priceValidity}
                              </span>
                            ) : null}
                          </div>
                        )}
                      </td>

                      {/* 5. Configured Special Periods */}
                      <td className="py-3 px-4">
                        {periodsCount > 0 ? (
                          <div className="space-y-1">
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[11px] font-bold inline-block border border-blue-100">
                              {periodsCount} Date {periodsCount === 1 ? "Period" : "Periods"}
                            </span>
                            <div className="text-[10px] text-zinc-400">
                              {hotel.pricePeriods?.slice(0, 2).map((p: any, idx: number) => (
                                <div key={idx} className="truncate max-w-[130px]">
                                  {p.validFrom} : {p.pricePerNight} SAR
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-zinc-400">Standard only</span>
                        )}
                      </td>

                      {/* 6. Room Types */}
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-zinc-100 text-zinc-700 rounded text-[11px] font-semibold">
                          {hotel.rooms?.length || 0} Tariffs
                        </span>
                      </td>

                      {/* 7. Status */}
                      <td className="py-3 px-4">
                        {hotel.isActive ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded">
                            <FaCheck className="text-[9px]" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">
                            <FaTimes className="text-[9px]" /> Hidden
                          </span>
                        )}
                      </td>

                      {/* 8. Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/hotels/${hotel.id}/edit`}
                            className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <FaEdit className="text-[11px]" />
                            <span>Edit</span>
                          </Link>

                          <button
                            onClick={() => handleDelete(hotel.id, hotel.name)}
                            disabled={deletingId === hotel.id}
                            className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded font-semibold text-xs inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {deletingId === hotel.id ? (
                              <FaSpinner className="animate-spin text-[11px]" />
                            ) : (
                              <FaTrash className="text-[11px]" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-zinc-400">
            <p className="text-sm">No hotels found matching your filter criteria.</p>
            <button
              onClick={handleClearFilters}
              className="mt-3 text-xs text-[#c5a059] font-bold hover:underline cursor-pointer"
            >
              Clear filters and view all
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
