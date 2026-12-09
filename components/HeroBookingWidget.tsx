"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaExchangeAlt,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaUserFriends,
} from "react-icons/fa";
import { useTranslations } from "next-intl";

export interface TransportRouteRate {
  id: string;
  route: string;
  fromCity: string;
  toCity: string;
  priceSar: number;
}

export interface TransportVehicleItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  seats: string;
  luggage: string;
  image: string;
  posterImage: string | null;
  startingPriceSar: number;
  description: string;
  features: string[];
  routes: TransportRouteRate[];
}

export type TripMode = "one-way" | "round-trip" | "ziyarat";

interface ParsedRoute {
  id: string;
  rawRoute: string;
  pickup: string;
  dropoff: string;
  isZiyarat: boolean;
  priceSar: number;
}

interface HeroBookingWidgetProps {
  vehicles: TransportVehicleItem[];
  onRouteMatchChange?: (info: {
    pickup: string;
    dropoff: string;
    mode: TripMode;
    vehicleId: string;
  }) => void;
}

const timeOptions = [
  "12:00",
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
] as const;

function getLocalDate(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const timezoneOffset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 10);
}

export function normalizeLocationName(value: string) {
  return value
    .trim()
    .replace(/\b(Madina|Medina|Medinah)\b/gi, "Madinah")
    .replace(/\bMecca\b/gi, "Makkah")
    .replace(/\bvia\b/gi, "via")
    .replace(/\s+/g, " ");
}

export function normalizeCompareKey(value: string) {
  return normalizeLocationName(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function parseTransportRoute(rate: TransportRouteRate): ParsedRoute {
  const raw = rate.route.trim();
  const isZiyarat = /ziyarat/i.test(raw);
  const separatorMatch = raw.match(/\s*(?:->|→|-|\bto\b)\s*/i);

  if (separatorMatch && separatorMatch.index !== undefined) {
    const left = normalizeLocationName(raw.slice(0, separatorMatch.index));
    const right = normalizeLocationName(
      raw.slice(separatorMatch.index + separatorMatch[0].length)
    );
    return {
      id: rate.id,
      rawRoute: raw,
      pickup: left || normalizeLocationName(rate.fromCity || "Makkah"),
      dropoff: right || normalizeLocationName(rate.toCity || "Madinah"),
      isZiyarat,
      priceSar: rate.priceSar,
    };
  }

  // Single-phrase route (e.g. "Madinah Ziyarat with Wadi Jin")
  const cityBase = normalizeLocationName(rate.fromCity || "Makkah");
  return {
    id: rate.id,
    rawRoute: raw,
    pickup: `${cityBase} Hotel`,
    dropoff: normalizeLocationName(raw),
    isZiyarat: true,
    priceSar: rate.priceSar,
  };
}

export function findMatchingVehicleRoute(
  vehicle: TransportVehicleItem | undefined,
  pickup: string,
  dropoff: string
): TransportRouteRate | null {
  if (!vehicle || !pickup || !dropoff) return null;
  const pickupKey = normalizeCompareKey(pickup);
  const dropoffKey = normalizeCompareKey(dropoff);

  for (const rate of vehicle.routes) {
    const parsed = parseTransportRoute(rate);
    if (
      normalizeCompareKey(parsed.pickup) === pickupKey &&
      normalizeCompareKey(parsed.dropoff) === dropoffKey
    ) {
      return rate;
    }
  }
  return null;
}

export default function HeroBookingWidget({
  vehicles,
  onRouteMatchChange,
}: HeroBookingWidgetProps) {
  const [mode, setMode] = useState<TripMode>("one-way");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [pickupTime, setPickupTime] = useState("12:00");
  const pickupDateRef = useRef<HTMLInputElement>(null);
  const returnDateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pickupDateRef.current) {
      pickupDateRef.current.min = getLocalDate();
      pickupDateRef.current.value = getLocalDate(1);
    }
    if (returnDateRef.current) {
      returnDateRef.current.min = getLocalDate(1);
      returnDateRef.current.value = getLocalDate(2);
    }
  }, []);

  // Initialize selected vehicle
  useEffect(() => {
    if (!vehicles.length) return;
    if (!vehicleId || !vehicles.some((v) => v.id === vehicleId)) {
      setVehicleId(vehicles[0].id);
    }
  }, [vehicles, vehicleId]);

  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === vehicleId) ?? vehicles[0];

  // Parse routes ONLY from the selected vehicle so every pickup/dropoff pair has a real price
  const vehicleParsedRoutes = useMemo(() => {
    if (!selectedVehicle) return [];
    return selectedVehicle.routes
      .map(parseTransportRoute)
      .filter((r) => (mode === "ziyarat" ? r.isZiyarat : !r.isZiyarat));
  }, [selectedVehicle, mode]);

  // Unique Pickup options for the selected vehicle & mode
  const pickupOptions = useMemo(() => {
    const map = new Map<string, string>();
    vehicleParsedRoutes.forEach((r) => {
      const key = normalizeCompareKey(r.pickup);
      if (!map.has(key)) map.set(key, r.pickup);
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [vehicleParsedRoutes]);

  // Ensure pickup is valid for current options
  const activePickup = useMemo(() => {
    if (pickup && pickupOptions.some((p) => normalizeCompareKey(p) === normalizeCompareKey(pickup))) {
      return pickupOptions.find((p) => normalizeCompareKey(p) === normalizeCompareKey(pickup))!;
    }
    return (
      pickupOptions.find((p) => p.toLowerCase().includes("jeddah airport")) ||
      pickupOptions[0] ||
      ""
    );
  }, [pickup, pickupOptions]);

  // Drop-off options that actually have a priced route from activePickup
  const dropoffOptions = useMemo(() => {
    const activePickupKey = normalizeCompareKey(activePickup);
    const map = new Map<string, string>();
    vehicleParsedRoutes.forEach((r) => {
      if (normalizeCompareKey(r.pickup) === activePickupKey) {
        const key = normalizeCompareKey(r.dropoff);
        if (!map.has(key)) map.set(key, r.dropoff);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [vehicleParsedRoutes, activePickup]);

  // Ensure dropoff is valid for activePickup
  const activeDropoff = useMemo(() => {
    if (dropoff && dropoffOptions.some((d) => normalizeCompareKey(d) === normalizeCompareKey(dropoff))) {
      return dropoffOptions.find((d) => normalizeCompareKey(d) === normalizeCompareKey(dropoff))!;
    }
    return (
      dropoffOptions.find((d) => d.toLowerCase().includes("makkah hotel")) ||
      dropoffOptions[0] ||
      ""
    );
  }, [dropoff, dropoffOptions]);

  // Sync state when auto-resolved
  useEffect(() => {
    if (activePickup && activePickup !== pickup) setPickup(activePickup);
  }, [activePickup, pickup]);

  useEffect(() => {
    if (activeDropoff && activeDropoff !== dropoff) setDropoff(activeDropoff);
  }, [activeDropoff, dropoff]);

  // Notify parent when route/vehicle selection changes
  useEffect(() => {
    if (onRouteMatchChange && activePickup && activeDropoff) {
      onRouteMatchChange({
        pickup: activePickup,
        dropoff: activeDropoff,
        mode,
        vehicleId: selectedVehicle?.id || "",
      });
    }
  }, [activePickup, activeDropoff, mode, selectedVehicle, onRouteMatchChange]);

  const outboundRate = useMemo(() => {
    return findMatchingVehicleRoute(selectedVehicle, activePickup, activeDropoff);
  }, [selectedVehicle, activePickup, activeDropoff]);

  const returnRate = useMemo(() => {
    if (mode !== "round-trip") return null;
    return findMatchingVehicleRoute(selectedVehicle, activeDropoff, activePickup);
  }, [mode, selectedVehicle, activePickup, activeDropoff]);

  const exactPrice = useMemo(() => {
    if (!outboundRate) return null;
    if (mode === "round-trip") {
      return outboundRate.priceSar + (returnRate ? returnRate.priceSar : outboundRate.priceSar);
    }
    return outboundRate.priceSar;
  }, [outboundRate, returnRate, mode]);

  const canSwap = useMemo(() => {
    if (mode === "ziyarat" || !activePickup || !activeDropoff) return false;
    return Boolean(findMatchingVehicleRoute(selectedVehicle, activeDropoff, activePickup));
  }, [mode, selectedVehicle, activePickup, activeDropoff]);

  const whatsappUrl = "https://wa.me/447882749006";

  function changeMode(nextMode: TripMode) {
    setMode(nextMode);
    setPickup("");
    setDropoff("");
  }

  function swapLocations() {
    if (!canSwap) return;
    const prevPickup = activePickup;
    const prevDropoff = activeDropoff;
    setPickup(prevDropoff);
    setDropoff(prevPickup);
  }

  function openWhatsApp(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    if (!selectedVehicle) return;
    const pickupDate = pickupDateRef.current?.value || getLocalDate(1);
    const returnDate = returnDateRef.current?.value || getLocalDate(2);
    const whatsappMessage = [
      `Salam Nexora Journeys, I would like to book a ${mode === "one-way" ? "one-way transfer" : mode === "round-trip" ? "round trip" : "Ziyarat tour"}.`,
      `Pickup: ${activePickup}`,
      `Drop-off: ${activeDropoff}`,
      `Pickup date: ${pickupDate}`,
      ...(mode === "round-trip" ? [`Return date: ${returnDate}`] : []),
      `Pickup time: ${pickupTime}`,
      `Vehicle: ${selectedVehicle.name} (${selectedVehicle.seats})`,
      exactPrice !== null
        ? `Route fare: SAR ${exactPrice}`
        : "Please confirm the fare for this route.",
    ].join("\n");

    window.open(
      `${whatsappUrl}?text=${encodeURIComponent(whatsappMessage)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const fieldClassName =
    "mt-2 h-11 w-full min-w-0 appearance-none rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-800 dark:text-zinc-100 outline-none transition focus:border-[#0d4c3b] dark:focus:border-[#c5a059] focus:ring-2 focus:ring-[#0d4c3b]/10";

  const tTransport = useTranslations("transport");
  const tCommon = useTranslations("common");

  if (!vehicles.length) return null;

  return (
    <div className="w-full rounded-[24px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-black p-4 text-slate-900 dark:text-zinc-100 shadow-[0_14px_45px_rgba(0,0,0,0.08)] sm:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-100 dark:border-zinc-800 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-[#d7e3df] dark:border-zinc-800 bg-[#f3f7f5] dark:bg-zinc-950 p-1">
          {([
            ["one-way", tTransport("oneWay")],
            ["round-trip", tTransport("roundTrip")],
            ["ziyarat", tTransport("ziyaratTour")],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => changeMode(value)}
              aria-pressed={mode === value}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer sm:px-4 sm:text-sm ${
                mode === value
                  ? "bg-[#0d4c3b] dark:bg-[#c5a059] text-white dark:text-black shadow-sm"
                  : "text-slate-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-900 hover:text-[#0d4c3b] dark:hover:text-[#c5a059]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-600 dark:text-zinc-400 sm:justify-end">
          <span className="inline-flex items-center gap-1.5">
            <FaCheckCircle aria-hidden="true" className="text-[#0d7357] dark:text-[#c5a059]" />
            {tTransport("fuelIncluded")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FaShieldAlt aria-hidden="true" className="text-[#c5901d]" />
            {tTransport("payOnArrival")}
          </span>
        </div>
      </div>

      <div className="grid gap-x-4 gap-y-3 border-b border-slate-100 dark:border-zinc-800 py-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="block min-w-0 text-xs font-semibold text-[#163c34] dark:text-zinc-200">
          <span className="inline-flex items-center gap-2">
            <FaMapMarkerAlt aria-hidden="true" className="text-[#d59b27]" />
            {tTransport("pickupLocation")}
          </span>
          <select
            value={activePickup}
            onChange={(event) => {
              setPickup(event.target.value);
            }}
            className={fieldClassName}
            aria-label="Pickup location"
          >
            {pickupOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={swapLocations}
          disabled={!canSwap}
          aria-label="Swap pickup and drop-off locations"
          title={canSwap ? "Swap pickup and drop-off" : "Reverse route not available"}
          className="mt-7 hidden h-10 w-10 items-center justify-center self-start rounded-full text-sm text-[#0d4c3b] transition hover:bg-[#eff5f2] disabled:opacity-35 md:flex cursor-pointer"
        >
          <FaExchangeAlt aria-hidden="true" />
          <span className="sr-only">Swap</span>
        </button>

        <label className="block min-w-0 text-xs font-semibold text-[#163c34] dark:text-zinc-200">
          <span className="inline-flex items-center gap-2">
            <FaArrowRight aria-hidden="true" className="text-[#d59b27]" />
            {tTransport("dropoffLocation")}
          </span>
          <select
            value={activeDropoff}
            onChange={(event) => setDropoff(event.target.value)}
            className={fieldClassName}
            aria-label="Drop-off location"
          >
            {dropoffOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </label>

        <label className="block min-w-0 text-xs font-semibold text-[#163c34] dark:text-zinc-200 md:col-span-3 lg:col-span-1">
          <span className="inline-flex items-center gap-2">
            <FaUserFriends aria-hidden="true" className="text-[#d59b27]" />
            {tTransport("groupAndVehicle")}
          </span>
          <select
            value={selectedVehicle?.id || ""}
            onChange={(event) => setVehicleId(event.target.value)}
            className={fieldClassName}
            aria-label="Group and vehicle"
          >
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.name} — {vehicle.seats}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 py-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr]">
        <label className="block min-w-0 text-xs font-semibold text-[#163c34] dark:text-zinc-200">
          <span className="inline-flex items-center gap-2">
            <FaCalendarAlt aria-hidden="true" className="text-[#d59b27]" />
            {tTransport("pickupDate")}
          </span>
          <input
            type="date"
            ref={pickupDateRef}
            defaultValue=""
            onChange={(event) => {
              if (!returnDateRef.current) return;
              returnDateRef.current.min = event.target.value;
              if (returnDateRef.current.value < event.target.value) {
                returnDateRef.current.value = event.target.value;
              }
            }}
            className={fieldClassName}
            aria-label="Pickup date"
          />
        </label>

        <label className="block min-w-0 text-xs font-semibold text-[#163c34] dark:text-zinc-200">
          <span className="inline-flex items-center gap-2">
            <FaClock aria-hidden="true" className="text-[#d59b27]" />
            {tTransport("pickupTime")}
          </span>
          <select
            value={pickupTime}
            onChange={(event) => setPickupTime(event.target.value)}
            className={fieldClassName}
            aria-label="Pickup time"
          >
            {timeOptions.map((time) => (
              <option key={time} value={time}>
                {new Date(`2000-01-01T${time}:00`).toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </option>
            ))}
          </select>
        </label>

        <div className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-[#f5f8f6] p-3.5 sm:col-span-2 sm:flex-row sm:items-center lg:col-span-1">
          <div className="min-w-0">
            <p className="truncate text-[11px] text-slate-500">
              {activePickup} {mode === "round-trip" ? "⇄" : "→"} {activeDropoff}
            </p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight text-[#0d4c3b]">
              {exactPrice !== null
                ? `SAR ${exactPrice.toLocaleString()}`
                : "Select route"}
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={openWhatsApp}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#d7ad2f] px-5 text-sm font-bold text-[#102b24] shadow-sm transition hover:bg-[#c99e20] focus:outline-none focus:ring-2 focus:ring-[#0d4c3b] focus:ring-offset-2"
          >
            Book Now <FaArrowRight aria-hidden="true" />
          </a>
        </div>
      </div>

      {mode === "round-trip" && (
        <label className="mb-4 block max-w-xs text-xs font-semibold text-[#163c34]">
          <span className="inline-flex items-center gap-2">
            <FaCalendarAlt aria-hidden="true" className="text-[#d59b27]" />
            Return Date
          </span>
          <input
            type="date"
            ref={returnDateRef}
            defaultValue=""
            className={fieldClassName}
            aria-label="Return date"
          />
        </label>
      )}

      {selectedVehicle && (
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 text-[11px] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-slate-500">
            Selected vehicle:{" "}
            <span className="font-semibold text-slate-800">{selectedVehicle.name}</span>
            <span>
              {" "}
              ({selectedVehicle.seats}, {selectedVehicle.luggage})
            </span>
          </p>
          <p className="text-slate-600">
            Showing live route rates from our fleet below —{" "}
            <span className="font-semibold text-[#0d4c3b]">
              Starting from SAR {selectedVehicle.startingPriceSar.toLocaleString()}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
