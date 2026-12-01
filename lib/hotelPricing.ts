export interface HotelPricePeriodItem {
  id?: string;
  validFrom: string;
  validUntil: string;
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

  // Matching price period: covers checkIn OR overlaps with stay
  let matchedPeriod = periods.find(
    (p) => stayStart >= p.validFrom && stayStart <= p.validUntil
  );

  if (!matchedPeriod && validCheckOut) {
    // If checkIn was just before period or stay overlaps
    matchedPeriod = periods.find(
      (p) => stayStart <= p.validUntil && stayEnd >= p.validFrom
    );
  }

  if (matchedPeriod) {
    const periodNightlyRate = Number(matchedPeriod.pricePerNight);
    const baseStarting = Number(hotel.startingPrice || 0);
    const ratio = baseStarting > 0 ? periodNightlyRate / baseStarting : 1;
    const periodValidity = formatHotelPriceValidity(matchedPeriod.validFrom, matchedPeriod.validUntil) || "";

    const effectiveRooms = Array.isArray(hotel.rooms)
      ? hotel.rooms.map((r) => {
          const baseRoomPrice = Number(r.pricePerNight || baseStarting || periodNightlyRate);
          const scaledPrice = baseStarting > 0 ? Math.round(baseRoomPrice * ratio) : periodNightlyRate;
          return {
            id: r.id,
            roomType: r.roomType,
            capacity: r.capacity || 2,
            pricePerNight: scaledPrice,
            totalPrice: scaledPrice * nights,
            hasKaabaView: Boolean(r.hasKaabaView),
          };
        })
      : [];

    return {
      hasPrice: true,
      isContactPricing: false,
      isDateFiltered: true,
      isValidForDates: true,
      effectiveStartingPrice: periodNightlyRate,
      nights,
      totalPrice: periodNightlyRate * nights,
      rateSource: "SPECIAL_PERIOD",
      rateDescription: `Special Period (${periodValidity})`,
      appliedPeriod: {
        validFrom: matchedPeriod.validFrom,
        validUntil: matchedPeriod.validUntil,
        pricePerNight: periodNightlyRate,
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
