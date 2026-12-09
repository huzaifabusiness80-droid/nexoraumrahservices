"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaSuitcase,
  FaUserFriends,
  FaArrowRight,
  FaSpinner,
  FaWhatsapp,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import HeroBookingWidget, {
  TransportVehicleItem,
  TripMode,
  findMatchingVehicleRoute,
} from "@/components/HeroBookingWidget";

export default function TransportFleetSection() {
  const tTransport = useTranslations("transport");
  const tCommon = useTranslations("common");
  const [vehicles, setVehicles] = useState<TransportVehicleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [activeSelection, setActiveSelection] = useState<{
    pickup: string;
    dropoff: string;
    mode: TripMode;
    vehicleId: string;
  }>({
    pickup: "",
    dropoff: "",
    mode: "one-way",
    vehicleId: "",
  });

  useEffect(() => {
    async function fetchVehicles() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch("/api/services/transport");
        const data: {
          success?: boolean;
          vehicles?: TransportVehicleItem[];
          error?: string;
        } = await res.json();
        if (!res.ok || !data.success || !Array.isArray(data.vehicles)) {
          throw new Error(
            data.error || "Unable to load transport vehicles from the database."
          );
        }
        setVehicles(data.vehicles);
      } catch (err) {
        console.error("Failed to load transport vehicles:", err);
        setError(
          err instanceof Error ? err.message : "Unable to load transport vehicles."
        );
      } finally {
        setLoading(false);
      }
    }
    fetchVehicles();
  }, [retryCount]);

  const handleRouteMatchChange = useCallback(
    (info: {
      pickup: string;
      dropoff: string;
      mode: TripMode;
      vehicleId: string;
    }) => {
      setActiveSelection(info);
    },
    []
  );

  if (loading) {
    return (
      <section className="w-full py-20 text-center">
        <FaSpinner className="animate-spin text-[#c5a059] text-3xl mx-auto mb-4" />
        <p className="text-zinc-500 text-sm uppercase tracking-widest">
          {tTransport("loadingFleet")}
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="w-full py-20 text-center">
        <p className="text-red-500 text-sm mb-4">{error}</p>
        <button
          onClick={() => setRetryCount((count) => count + 1)}
          className="px-6 py-2.5 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
        >
          Retry
        </button>
      </section>
    );
  }

  return (
    <section className="w-full">
      {/* Moved Hero Booking Widget using live transport data */}
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-4">
        <HeroBookingWidget
          vehicles={vehicles}
          onRouteMatchChange={handleRouteMatchChange}
        />
      </div>

      {/* Vehicle Cards Grid */}
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-6">
          {tTransport("showingVehicles", { count: vehicles.length, total: vehicles.length })}
          {activeSelection.pickup && activeSelection.dropoff && (
            <span className="ml-2 text-[#9b762c]">
              • {activeSelection.pickup} → {activeSelection.dropoff}
            </span>
          )}
        </p>

        <AnimatePresence mode="wait">
          {vehicles.length > 0 ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {vehicles.map((car, idx) => {
                const detailUrl = `/transport/${car.slug}`;
                const matchedRate = findMatchingVehicleRoute(
                  car,
                  activeSelection.pickup,
                  activeSelection.dropoff
                );
                const returnRate =
                  activeSelection.mode === "round-trip"
                    ? findMatchingVehicleRoute(
                        car,
                        activeSelection.dropoff,
                        activeSelection.pickup
                      )
                    : null;
                const routePrice = matchedRate
                  ? activeSelection.mode === "round-trip"
                    ? matchedRate.priceSar +
                      (returnRate ? returnRate.priceSar : matchedRate.priceSar)
                    : matchedRate.priceSar
                  : null;
                const isSelectedVehicle = activeSelection.vehicleId === car.id;

                const bookingDetails =
                  matchedRate && routePrice !== null
                    ? `${activeSelection.pickup} ${activeSelection.mode === "round-trip" ? "⇄" : "→"} ${activeSelection.dropoff} (${routePrice} SAR)`
                    : `starting from ${car.startingPriceSar} SAR`;
                const whatsappMessage = encodeURIComponent(
                  `Salam Nexora Journeys, I would like to book the ${car.name} for ${bookingDetails}. Please confirm availability.`
                );
                const whatsappUrl = `https://wa.me/447882749006?text=${whatsappMessage}`;

                return (
                  <motion.div
                    key={car.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    className={`bg-white border shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden group ${
                      isSelectedVehicle
                        ? "border-[#c5a059] ring-1 ring-[#c5a059]/40"
                        : "border-zinc-200 hover:border-[#c5a059]/50"
                    }`}
                  >
                    {/* Vehicle Image */}
                    <Link
                      href={detailUrl}
                      className="block relative overflow-hidden bg-zinc-950"
                    >
                      <div className="relative w-full h-52 sm:h-56">
                        <Image
                          src={car.image}
                          alt={car.name}
                          fill
                          className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      </div>
                      {isSelectedVehicle && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#c5a059] text-black text-[10px] font-bold uppercase tracking-wider">
                          Selected
                        </span>
                      )}
                      {/* Name & Category overlay */}
                      <div className="absolute bottom-4 left-5 right-5 text-white">
                        <span className="text-[10px] tracking-widest uppercase font-bold text-[#e4be72]">
                          {car.category}
                        </span>
                        <h3 className="text-lg sm:text-xl font-extrabold uppercase tracking-wider text-white">
                          {car.name}
                        </h3>
                      </div>
                    </Link>

                    {/* Card Body */}
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      {/* Specs: Seats & Luggage */}
                      <div className="grid grid-cols-2 border border-[#c5a059]/30 divide-x divide-[#c5a059]/20 text-center mb-5">
                        <div className="py-2.5 px-3 bg-[#fdfbf6] dark:bg-zinc-950">
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                            {tTransport("passengers")}
                          </span>
                          <span className="text-xs sm:text-sm font-extrabold text-zinc-900 flex items-center justify-center gap-1.5 mt-0.5">
                            <FaUserFriends className="text-[#c5a059] text-sm" />
                            {car.seats}
                          </span>
                        </div>
                        <div className="py-2.5 px-3 bg-[#fdfbf6] dark:bg-zinc-950">
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                            {tTransport("luggage")}
                          </span>
                          <span className="text-xs sm:text-sm font-extrabold text-zinc-900 flex items-center justify-center gap-1.5 mt-0.5">
                            <FaSuitcase className="text-[#c5a059] text-sm" />
                            {car.luggage}
                          </span>
                        </div>
                      </div>

                      {/* Price Display */}
                      <div className="flex-1 flex flex-col justify-end">
                        {matchedRate && routePrice !== null ? (
                          <div className="bg-[#faf6ed] border border-[#c5a059]/30 p-4 mb-4">
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-1">
                              {tTransport("selectedRouteFare")}
                            </p>
                            <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900">
                              {routePrice}{" "}
                              <span className="text-sm text-[#9b762c] font-bold">
                                {tCommon("sar")}
                              </span>
                            </p>
                            <p
                              className="text-[10px] text-zinc-500 mt-1 leading-snug truncate"
                              title={matchedRate.route}
                            >
                              {matchedRate.route}
                            </p>
                          </div>
                        ) : (
                          <div className="mb-4">
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-1">
                              {tCommon("startingFrom")}
                            </p>
                            <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900">
                              {car.startingPriceSar}{" "}
                              <span className="text-sm text-[#9b762c] font-bold">
                                {tCommon("sar")}
                              </span>
                            </p>
                          </div>
                        )}

                        {/* CTA Button */}
                        <Link
                          href={detailUrl}
                          className="w-full py-3 bg-[#c5a059] hover:bg-[#b08c47] text-white text-center font-bold tracking-[0.14em] uppercase text-xs transition-all flex items-center justify-center gap-2"
                        >
                          <span>{tCommon("viewDetails")}</span>
                          <FaArrowRight className="text-[10px]" />
                        </Link>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3 mt-2 bg-[#25D366] hover:bg-[#20ba5a] text-white text-center font-bold tracking-[0.14em] uppercase text-xs transition-all flex items-center justify-center gap-2"
                        >
                          <FaWhatsapp className="text-sm" />
                          <span>{tCommon("bookOnWhatsapp")}</span>
                        </a>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-20"
            >
              <p className="text-zinc-400 text-sm mb-4">
                No vehicles found in the database.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
