import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  isValidHotelDate,
  resolveHotelPricingForDates,
  calculateNights,
} from "@/lib/hotelPricing";

// Public API: Get all active hotels with rooms & resolved date pricing
// Supports: ?city=...&stars=...&sort=...&search=...&checkIn=...&checkOut=...
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city") || "";
    const stars = searchParams.get("stars") || "";
    const sort = searchParams.get("sort") || "";
    const search = searchParams.get("search") || "";
    const featured = searchParams.get("featured") || "";
    const checkIn = searchParams.get("checkIn") || "";
    const checkOut = searchParams.get("checkOut") || "";

    const validCheckIn = isValidHotelDate(checkIn) ? checkIn : "";
    const validCheckOut = isValidHotelDate(checkOut) ? checkOut : "";

    const where: any = { isActive: true };

    if (city) {
      where.city = { in: city.split(","), mode: "insensitive" };
    }

    if (stars) {
      const starValues = stars
        .split(",")
        .map(Number)
        .filter((value) => Number.isInteger(value) && value > 0 && value <= 5);
      if (starValues.length > 0) {
        where.stars = { in: [...new Set(starValues)] };
      }
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { distance: { contains: search, mode: "insensitive" } },
      ];
    }

    if (featured === "true") {
      where.featured = true;
    }

    const hotels = await prisma.hotel.findMany({
      where,
      include: {
        rooms: { orderBy: { pricePerNight: "asc" } },
        pricePeriods: { orderBy: { validFrom: "asc" } },
      },
      orderBy: { order: "asc" },
    });

    const nights = calculateNights(validCheckIn, validCheckOut);

    const customerHotels = hotels.map((hotel) => {
      const pricing = resolveHotelPricingForDates(
        hotel,
        validCheckIn || null,
        validCheckOut || null
      );

      return {
        ...hotel,
        startingPrice: pricing.effectiveStartingPrice,
        isContactPricing: pricing.isContactPricing || !pricing.hasPrice,
        rooms: pricing.effectiveRooms,
        appliedPricePeriod: pricing.appliedPeriod,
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
        },
      };
    });

    // Custom sorting incorporating date-resolved prices
    if (sort === "price-asc") {
      customerHotels.sort((a, b) => {
        const aHasPrice = a.pricingDetails.hasPrice;
        const bHasPrice = b.pricingDetails.hasPrice;
        if (aHasPrice !== bHasPrice) return aHasPrice ? -1 : 1;
        return a.startingPrice - b.startingPrice;
      });
    } else if (sort === "price-desc") {
      customerHotels.sort((a, b) => {
        const aHasPrice = a.pricingDetails.hasPrice;
        const bHasPrice = b.pricingDetails.hasPrice;
        if (aHasPrice !== bHasPrice) return aHasPrice ? -1 : 1;
        return b.startingPrice - a.startingPrice;
      });
    } else if (sort === "stars-desc") {
      customerHotels.sort((a, b) => (b.stars || 3) - (a.stars || 3));
    } else if (sort === "distance") {
      customerHotels.sort((a, b) => {
        const distA = parseInt(a.distance) || 9999;
        const distB = parseInt(b.distance) || 9999;
        return distA - distB;
      });
    }

    return NextResponse.json({
      success: true,
      hotels: customerHotels,
      searchMeta: {
        checkIn: validCheckIn,
        checkOut: validCheckOut,
        nights,
      },
    });
  } catch (error: any) {
    if (error?.digest === "NEXT_PRERENDER_INTERRUPTED") throw error;
    console.error("Public hotels API error:", error);
    return NextResponse.json({ error: error?.message }, { status: 500 });
  }
}
