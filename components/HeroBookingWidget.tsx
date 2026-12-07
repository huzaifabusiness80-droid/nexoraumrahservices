"use client";

import { useEffect, useRef, useState } from "react";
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
import { transportVehicles } from "@/lib/data/transportData";

type TripMode = "one-way" | "round-trip" | "ziyarat";

const transferLocations = [
  { value: "jeddah-airport", label: "Jeddah Airport (KAIA Terminal 1)", rateName: "Jeddah Airport" },
  { value: "makkah-hotel", label: "Makkah Hotel", rateName: "Makkah Hotel" },
  { value: "madinah-hotel", label: "Madinah Hotel", rateName: "Madinah Hotel" },
  { value: "madinah-airport", label: "Madinah Airport", rateName: "Madinah Airport" },
  { value: "jeddah-hotel", label: "Jeddah Hotel", rateName: "Jeddah Hotel" },
  { value: "makkah-station", label: "Makkah Train Station", rateName: "Makkah Train Station" },
  { value: "madinah-station", label: "Madinah Train Station", rateName: "Madinah Train Station" },
] as const;

const ziyaratLocations = [
  { value: "makkah-hotel", label: "Makkah Hotel / Residence", rateName: "Makkah Hotel" },
  { value: "makkah-ziyarat", label: "Makkah Ziyarat Tour", rateName: "Makkah Ziyarat" },
  { value: "madinah-hotel", label: "Madinah Hotel / Residence", rateName: "Madinah Hotel" },
  { value: "madinah-ziyarat", label: "Madinah Ziyarat Tour", rateName: "Madinah Ziyarat" },
  { value: "badr-ziyarat", label: "Badr Ziyarat Tour", rateName: "Badr Ziyarat" },
] as const;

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

function normalizeRoute(value: string) {
  return value
    .toLowerCase()
    .replace(/\b(madina|madinah|medinah|medina)\b/g, "madinah")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findRoutePrice(vehicleId: string, pickup: string, dropoff: string) {
  const vehicle = transportVehicles.find((item) => item.id === vehicleId);
  const pickupLocation = [...transferLocations, ...ziyaratLocations].find((item) => item.value === pickup);
  const dropoffLocation = [...transferLocations, ...ziyaratLocations].find((item) => item.value === dropoff);
  if (!vehicle || !pickupLocation || !dropoffLocation) return null;

  const isZiyarat = dropoff.includes("ziyarat");
  const normalizedPickup = normalizeRoute(pickupLocation.rateName);
  const normalizedDropoff = normalizeRoute(dropoffLocation.rateName);
  const rate = vehicle.rateList.find((item) => {
    const route = normalizeRoute(item.route);
    if (isZiyarat) {
      return route.includes("ziyarat") && route.includes(normalizedDropoff.replace(" ziyarat", "").replace(" tour", ""));
    }
    return route.includes(normalizedPickup) && route.includes(normalizedDropoff);
  });

  return rate?.priceSar ?? null;
}

export default function HeroBookingWidget() {
  const [mode, setMode] = useState<TripMode>("one-way");
  const [pickup, setPickup] = useState("jeddah-airport");
  const [dropoff, setDropoff] = useState("makkah-hotel");
  const [vehicleId, setVehicleId] = useState("gmc-yukon");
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

  const locations = mode === "ziyarat" ? ziyaratLocations : transferLocations;
  const selectedVehicle = transportVehicles.find((vehicle) => vehicle.id === vehicleId) ?? transportVehicles[0];
  const exactPrice = mode === "round-trip" ? null : findRoutePrice(vehicleId, pickup, dropoff);
  const pickupLabel = locations.find((location) => location.value === pickup)?.label ?? pickup;
  const dropoffLabel = locations.find((location) => location.value === dropoff)?.label ?? dropoff;
  const whatsappUrl = "https://wa.me/447882749006";

  function changeMode(nextMode: TripMode) {
    setMode(nextMode);
    if (nextMode === "ziyarat") {
      setPickup("makkah-hotel");
      setDropoff("makkah-ziyarat");
    } else {
      setPickup("jeddah-airport");
      setDropoff("makkah-hotel");
    }
  }

  function swapLocations() {
    setPickup(dropoff);
    setDropoff(pickup);
  }

  function openWhatsApp(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const pickupDate = pickupDateRef.current?.value || getLocalDate(1);
    const returnDate = returnDateRef.current?.value || getLocalDate(2);
    const whatsappMessage = [
      `Salam Nexora Journeys, I would like to book a ${mode === "one-way" ? "one-way transfer" : mode === "round-trip" ? "round trip" : "Ziyarat tour"}.`,
      `Pickup: ${pickupLabel}`,
      `Drop-off: ${dropoffLabel}`,
      `Pickup date: ${pickupDate}`,
      ...(mode === "round-trip" ? [`Return date: ${returnDate}`] : []),
      `Pickup time: ${pickupTime}`,
      `Vehicle: ${selectedVehicle.name} (${selectedVehicle.seats})`,
      exactPrice !== null ? `Route fare: ${exactPrice} SAR` : "Please confirm the fare for this route.",
    ].join("\n");

    window.open(
      `${whatsappUrl}?text=${encodeURIComponent(whatsappMessage)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const fieldClassName =
    "mt-2 h-11 w-full min-w-0 appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800 outline-none transition focus:border-[#0d4c3b] focus:ring-2 focus:ring-[#0d4c3b]/10";

  return (
    <div className="w-full rounded-[24px] border border-white/80 bg-white p-4 text-slate-900 shadow-[0_24px_70px_rgba(0,0,0,0.2)] sm:p-5">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-[#d7e3df] bg-[#f3f7f5] p-1">
          {([
            ["one-way", "One-Way Transfer"],
            ["round-trip", "Round-Trip"],
            ["ziyarat", "Ziyarat Tour"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => changeMode(value)}
              aria-pressed={mode === value}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                mode === value
                  ? "bg-[#0d4c3b] text-white shadow-sm"
                  : "text-slate-600 hover:bg-white hover:text-[#0d4c3b]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-600 sm:justify-end">
          <span className="inline-flex items-center gap-1.5">
            <FaCheckCircle aria-hidden="true" className="text-[#0d7357]" />
            Fuel, tolls & airport parking included
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FaShieldAlt aria-hidden="true" className="text-[#c5901d]" />
            Pay on arrival or online
          </span>
        </div>
      </div>

      <div className="grid gap-x-4 gap-y-3 border-b border-slate-100 py-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="block min-w-0 text-xs font-semibold text-[#163c34]">
          <span className="inline-flex items-center gap-2">
            <FaMapMarkerAlt aria-hidden="true" className="text-[#d59b27]" />
            Pickup Location
          </span>
          <select
            value={pickup}
            onChange={(event) => setPickup(event.target.value)}
            className={fieldClassName}
            aria-label="Pickup location"
          >
            {locations.map((location) => (
              <option key={location.value} value={location.value} disabled={location.value === dropoff}>
                {location.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={swapLocations}
          aria-label="Swap pickup and drop-off locations"
          className="mt-7 hidden h-10 w-10 items-center justify-center self-start rounded-full text-sm text-[#0d4c3b] transition hover:bg-[#eff5f2] md:flex"
        >
          <FaExchangeAlt aria-hidden="true" />
          <span className="sr-only">Swap</span>
        </button>

        <label className="block min-w-0 text-xs font-semibold text-[#163c34]">
          <span className="inline-flex items-center gap-2">
            <FaArrowRight aria-hidden="true" className="text-[#d59b27]" />
            Drop-off Location
          </span>
          <select
            value={dropoff}
            onChange={(event) => setDropoff(event.target.value)}
            className={fieldClassName}
            aria-label="Drop-off location"
          >
            {locations.map((location) => (
              <option key={location.value} value={location.value} disabled={location.value === pickup}>
                {location.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block min-w-0 text-xs font-semibold text-[#163c34] md:col-span-3 lg:col-span-1">
          <span className="inline-flex items-center gap-2">
            <FaUserFriends aria-hidden="true" className="text-[#d59b27]" />
            Group & Vehicle
          </span>
          <select
            value={vehicleId}
            onChange={(event) => setVehicleId(event.target.value)}
            className={fieldClassName}
            aria-label="Group and vehicle"
          >
            {transportVehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.seats} ({vehicle.name})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 py-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr]">
        <label className="block min-w-0 text-xs font-semibold text-[#163c34]">
          <span className="inline-flex items-center gap-2">
            <FaCalendarAlt aria-hidden="true" className="text-[#d59b27]" />
            Pickup Date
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

        <label className="block min-w-0 text-xs font-semibold text-[#163c34]">
          <span className="inline-flex items-center gap-2">
            <FaClock aria-hidden="true" className="text-[#d59b27]" />
            Pickup Time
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
              {exactPrice !== null ? `${pickupLabel} → ${dropoffLabel}` : "Final fare confirmed for your route"}
            </p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight text-[#0d4c3b]">
              {exactPrice !== null ? `SAR ${exactPrice.toLocaleString()}` : "Request a quote"}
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

      <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 text-[11px] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-slate-500">
          Selected vehicle: <span className="font-semibold text-slate-800">{selectedVehicle.name}</span>
          <span> ({selectedVehicle.seats}, {selectedVehicle.luggage})</span>
        </p>
        <p className="text-slate-700">
          Need a multi-city itinerary or instant voucher form?{" "}
          <a
            href="/services/umrah-transport"
            className="font-semibold text-[#0d4c3b] underline decoration-[#0d4c3b]/40 underline-offset-2 transition hover:text-[#c28d18]"
          >
            Open full booking page <FaArrowRight aria-hidden="true" className="ml-1 inline text-[9px]" />
          </a>
        </p>
      </div>

    </div>
  );
}
