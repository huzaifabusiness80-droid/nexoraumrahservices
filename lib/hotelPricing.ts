export interface HotelPricePeriodItem {
  id?: string;
  validFrom: string;
  validUntil: string;
  roomType?: string;
  pricePerNight: number;
}

export interface HotelPricingEntity {
  id?: string;
  name?: string;
  slug?: string;
  city?: string;
  isContactPricing?: boolean;
  startingPrice?: number | null;
  priceValidFrom?: string | null;
  priceValidUntil?: string | null;
  pricePeriods?: HotelPricePeriodItem[];
  rooms?: Array<{
    id?: string;
    roomType: string;
    capacity?: number;
    pricePerNight?: number;
    hasKaabaView?: boolean;
  }>;
}

export interface ResolvedHotelPricing {
  hasPrice: boolean;
  isContactPricing: boolean;
  isDateFiltered: boolean;
  isValidForDates: boolean;
  effectiveStartingPrice: number;
  nights: number;
  totalPrice: number;
  rateSource: "SPECIAL_PERIOD" | "BASE_PRICE" | "CONTACT_PRICING" | "EXPIRED_OR_OUT_OF_RANGE";
  rateDescription: string;
  appliedPeriod: {
    validFrom: string;
    validUntil: string;
    roomType?: string;
    pricePerNight: number;
    label: string;
    isCustomPeriod: boolean;
  } | null;
  effectiveRooms: Array<{
    id?: string;
    roomType: string;
    capacity: number;
    pricePerNight: number;
    totalPrice: number;
    hasKaabaView: boolean;
  }>;
}

export function isValidHotelDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function formatHotelDate(value: string): string {
  if (!isValidHotelDate(value)) return value;
  const date = new Date(`${value}T00:00:00.000Z`);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatHotelPriceValidity(from?: string | null, until?: string | null): string | null {
  const hasFrom = from && isValidHotelDate(from);
  const hasUntil = until && isValidHotelDate(until);
  if (!hasFrom && !hasUntil) return null;

  if (hasFrom && hasUntil) {
    return `${formatHotelDate(from!)} – ${formatHotelDate(until!)}`;
  }
  if (hasFrom) {
    return `From ${formatHotelDate(from!)}`;
  }
  return hasUntil ? `Until ${formatHotelDate(until!)}` : null;
}

export function calculateNights(checkIn?: string | null, checkOut?: string | null): number {
  if (!checkIn || !isValidHotelDate(checkIn)) return 1;
  if (!checkOut || !isValidHotelDate(checkOut)) return 1;
  const start = new Date(`${checkIn}T00:00:00.000Z`).getTime();
  const end = new Date(`${checkOut}T00:00:00.000Z`).getTime();
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 1;
}

export function isHotelPriceAvailable(
  hotel: { isContactPricing?: boolean; startingPrice?: number | null; rooms?: Array<{ pricePerNight?: number }> }
): boolean {
  if (hotel.isContactPricing) return false;

  if (typeof hotel.startingPrice === "number" && hotel.startingPrice > 0) {
    return true;
  }

  if (Array.isArray(hotel.rooms) && hotel.rooms.length > 0) {
    return hotel.rooms.some((r) => Number(r.pricePerNight) > 0);
  }

  return false;
}

/**
 * Resolves hotel rate, applied period, and room tariffs for specific travel dates.
 */
export function resolveHotelPricingForDates(
  hotel: HotelPricingEntity,
  checkIn?: string | null,
  checkOut?: string | null
): ResolvedHotelPricing {
  const isContact = Boolean(hotel.isContactPricing);
  const validCheckIn = isValidHotelDate(checkIn) ? checkIn : null;
  const validCheckOut = isValidHotelDate(checkOut) ? checkOut : null;
  const isDateFiltered = Boolean(validCheckIn);
  const nights = calculateNights(validCheckIn, validCheckOut);

  // 1. Contact pricing is always contact-only
  if (isContact) {
    return {
      hasPrice: false,
      isContactPricing: true,
      isDateFiltered,
      isValidForDates: true,
      effectiveStartingPrice: 0,
      nights,
      totalPrice: 0,
      rateSource: "CONTACT_PRICING",
      rateDescription: "Contact for pricing",
      appliedPeriod: null,
      effectiveRooms: [],
    };
  }

  // 2. If no check-in date is selected, return base starting price
  if (!validCheckIn) {
    const hasPrice = isHotelPriceAvailable(hotel);
    const baseStarting = Number(hotel.startingPrice || 0);
    const rooms = Array.isArray(hotel.rooms)
      ? hotel.rooms.map((r) => {
        const roomPrice = Number(r.pricePerNight || baseStarting);
        return {
          id: r.id,
          roomType: r.roomType,
          capacity: r.capacity || 2,
          pricePerNight: roomPrice,
          totalPrice: roomPrice * nights,
          hasKaabaView: Boolean(r.hasKaabaView),
        };
      })
      : [];

    const validityText = formatHotelPriceValidity(hotel.priceValidFrom, hotel.priceValidUntil);

    return {
      hasPrice,
      isContactPricing: !hasPrice,
      isDateFiltered: false,
      isValidForDates: true,
      effectiveStartingPrice: hasPrice ? baseStarting : 0,
      nights,
      totalPrice: hasPrice ? baseStarting * nights : 0,
      rateSource: hasPrice ? "BASE_PRICE" : "CONTACT_PRICING",
      rateDescription: validityText ? `Valid ${validityText}` : "Standard Seasonal Rate",
      appliedPeriod: validityText
        ? {
          validFrom: hotel.priceValidFrom || "",
          validUntil: hotel.priceValidUntil || "",
          pricePerNight: baseStarting,
          label: validityText,
          isCustomPeriod: false,
        }
        : null,
      effectiveRooms: hasPrice ? rooms : [],
    };
  }

  // 3. Check-in date is provided. Check pricePeriods first
  const periods = Array.isArray(hotel.pricePeriods) ? hotel.pricePeriods : [];
  const stayStart = validCheckIn;
  const stayEnd = validCheckOut || validCheckIn;

  const matchingPeriods = periods.filter((period) =>
    stayStart >= period.validFrom && stayStart <= period.validUntil
  );
  if (matchingPeriods.length === 0 && validCheckOut) {
    matchingPeriods.push(
      ...periods.filter((period) => stayStart <= period.validUntil && stayEnd >= period.validFrom)
    );
  }

  const hotelRooms = Array.isArray(hotel.rooms) ? hotel.rooms : [];
  const roomSpecificPeriods = matchingPeriods.filter((period) => period.roomType?.trim());
  const generalPeriod = matchingPeriods.find((period) => !period.roomType?.trim());
  const matchedPeriod =
    generalPeriod ||
    roomSpecificPeriods.find((period) =>
      hotelRooms.some(
        (room) => room.roomType.trim().toLowerCase() === period.roomType?.trim().toLowerCase()
      )
    );

  if (matchedPeriod) {
    const periodNightlyRate = Number(matchedPeriod.pricePerNight);
    const baseStarting = Number(hotel.startingPrice || 0);
    const generalRatio = generalPeriod && baseStarting > 0 ? Number(generalPeriod.pricePerNight) / baseStarting : 1;
    const periodValidity = formatHotelPriceValidity(matchedPeriod.validFrom, matchedPeriod.validUntil) || "";

    const effectiveRooms = hotelRooms.map((room) => {
      const baseRoomPrice = Number(room.pricePerNight || baseStarting || periodNightlyRate);
      const roomPeriod = roomSpecificPeriods.find(
        (period) => period.roomType?.trim().toLowerCase() === room.roomType.trim().toLowerCase()
      );
      const nightlyRate = roomPeriod
        ? Number(roomPeriod.pricePerNight)
        : generalPeriod
          ? Math.round(baseRoomPrice * generalRatio)
          : baseRoomPrice;

      return {
        id: room.id,
        roomType: room.roomType,
        capacity: room.capacity || 2,
        pricePerNight: nightlyRate,
        totalPrice: nightlyRate * nights,
        hasKaabaView: Boolean(room.hasKaabaView),
      };
    });
    const effectiveStartingPrice = effectiveRooms.length
      ? Math.min(...effectiveRooms.map((room) => room.pricePerNight))
      : periodNightlyRate;
    const appliedPrice = generalPeriod ? Number(generalPeriod.pricePerNight) : periodNightlyRate;

    return {
      hasPrice: true,
      isContactPricing: false,
      isDateFiltered: true,
      isValidForDates: true,
      effectiveStartingPrice,
      nights,
      totalPrice: effectiveStartingPrice * nights,
      rateSource: "SPECIAL_PERIOD",
      rateDescription: `Special Period (${periodValidity})`,
      appliedPeriod: {
        validFrom: matchedPeriod.validFrom,
        validUntil: matchedPeriod.validUntil,
        roomType: matchedPeriod.roomType,
        pricePerNight: appliedPrice,
        label: periodValidity,
        isCustomPeriod: true,
      },
      effectiveRooms,
    };
  }

  // 4. No special price period matched. Check hotel base date validity
  const baseFrom = hotel.priceValidFrom;
  const baseUntil = hotel.priceValidUntil;
  const hasBaseFrom = baseFrom && isValidHotelDate(baseFrom);
  const hasBaseUntil = baseUntil && isValidHotelDate(baseUntil);

  if (hasBaseFrom && stayStart < baseFrom!) {
    return {
      hasPrice: false,
      isContactPricing: false,
      isDateFiltered: true,
      isValidForDates: false,
      effectiveStartingPrice: 0,
      nights,
      totalPrice: 0,
      rateSource: "EXPIRED_OR_OUT_OF_RANGE",
      rateDescription: `Rates valid starting ${formatHotelDate(baseFrom!)}`,
      appliedPeriod: null,
      effectiveRooms: [],
    };
  }

  if (hasBaseUntil && stayStart > baseUntil!) {
    return {
      hasPrice: false,
      isContactPricing: false,
      isDateFiltered: true,
      isValidForDates: false,
      effectiveStartingPrice: 0,
      nights,
      totalPrice: 0,
      rateSource: "EXPIRED_OR_OUT_OF_RANGE",
      rateDescription: `Rates expired on ${formatHotelDate(baseUntil!)}`,
      appliedPeriod: null,
      effectiveRooms: [],
    };
  }

  // 5. Within base validity (or no validity set)
  const hasBasePrice = isHotelPriceAvailable(hotel);
  const basePrice = Number(hotel.startingPrice || 0);
  const validityText = formatHotelPriceValidity(baseFrom, baseUntil);

  const effectiveRooms = Array.isArray(hotel.rooms)
    ? hotel.rooms.map((r) => {
      const roomPrice = Number(r.pricePerNight || basePrice);
      return {
        id: r.id,
        roomType: r.roomType,
        capacity: r.capacity || 2,
        pricePerNight: roomPrice,
        totalPrice: roomPrice * nights,
        hasKaabaView: Boolean(r.hasKaabaView),
      };
    })
    : [];

  return {
    hasPrice: hasBasePrice,
    isContactPricing: !hasBasePrice,
    isDateFiltered: true,
    isValidForDates: true,
    effectiveStartingPrice: hasBasePrice ? basePrice : 0,
    nights,
    totalPrice: hasBasePrice ? basePrice * nights : 0,
    rateSource: hasBasePrice ? "BASE_PRICE" : "CONTACT_PRICING",
    rateDescription: validityText ? `Valid ${validityText}` : "Standard Seasonal Rate",
    appliedPeriod: validityText
      ? {
        validFrom: baseFrom || "",
        validUntil: baseUntil || "",
        pricePerNight: basePrice,
        label: validityText,
        isCustomPeriod: false,
      }
      : null,
    effectiveRooms: hasBasePrice ? effectiveRooms : [],
  };
}

export const HOTEL_STANDARD_ROOM_CATEGORIES = [
  { roomType: "Sharing Bed", capacity: 1 },
  { roomType: "Double Bed", capacity: 2 },
  { roomType: "Triple Bed", capacity: 3 },
  { roomType: "Quad Bed", capacity: 4 },
  { roomType: "Quint Bed", capacity: 5 },
] as const;

export const HOTEL_ROOM_TYPE_PRESETS = [
  { roomType: "Double Room (City View)", capacity: 2, hasKaabaView: false, defaultPrice: 450 },
  { roomType: "Triple Room", capacity: 3, hasKaabaView: false, defaultPrice: 550 },
  { roomType: "Quad Room", capacity: 4, hasKaabaView: false, defaultPrice: 650 },
  { roomType: "Quint Room (5 Beds)", capacity: 5, hasKaabaView: false, defaultPrice: 750 },
  { roomType: "Kaaba View Executive Suite", capacity: 2, hasKaabaView: true, defaultPrice: 950 },
  { roomType: "Sharing Bed", capacity: 1, hasKaabaView: false, defaultPrice: 150 },
] as const;

export const HOTEL_DISTANCE_OPTIONS = [
  { key: "under-200", label: "Under 200m (Haram Front)" },
  { key: "200-500", label: "200m - 500m (Walking)" },
  { key: "500-1000", label: "500m - 1000m" },
  { key: "above-1000", label: "Above 1000m" },
  { key: "shuttle", label: "Free Shuttle Service" },
] as const;

export const HOTEL_DISTANCE_SUGGESTIONS = [
  "50 Meter",
  "100 Meter",
  "200 Meter",
  "300 Meter",
  "400 Meter",
  "500 Meter",
  "600 Meter",
  "700 Meter",
  "800 Meter",
  "900 Meter",
  "1000 Meter",
  "1200 Meter",
  "24/7 Free Haram Shuttle",
] as const;

export function getHotelDistanceMeters(distance?: string | null): number {
  if (!distance) return 99999;
  if (/shuttle/i.test(distance)) return 99999;
  const match = distance.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 99999;
  const num = parseFloat(match[1]);
  if (Number.isNaN(num)) return 99999;
  return /km/i.test(distance) ? Math.round(num * 1000) : Math.round(num);
}

export function getHotelDistanceBucket(distance?: string | null): string | null {
  if (!distance) return null;
  if (/shuttle/i.test(distance)) return "shuttle";
  const meters = getHotelDistanceMeters(distance);
  if (meters === 99999) return null;
  if (meters <= 200) return "under-200";
  if (meters <= 500) return "200-500";
  if (meters <= 1000) return "500-1000";
  return "above-1000";
}
