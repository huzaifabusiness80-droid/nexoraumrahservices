import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  isValidHotelDate,
  resolveHotelPricingForDates,
  calculateNights,
} from "@/lib/hotelPricing";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city") || "";
    const search = searchParams.get("search") || "";
    const checkIn = searchParams.get("checkIn") || "";
    const checkOut = searchParams.get("checkOut") || "";

    const validCheckIn = isValidHotelDate(checkIn) ? checkIn : "";
    const validCheckOut = isValidHotelDate(checkOut) ? checkOut : "";

    const where: any = {};

    if (city && city !== "ALL") {
      where.city = { equals: city, mode: "insensitive" };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { distance: { contains: search, mode: "insensitive" } },
      ];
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

    const adminHotels = hotels.map((hotel) => {
      const pricing = resolveHotelPricingForDates(
        hotel,
        validCheckIn || null,
        validCheckOut || null
      );

      return {
        ...hotel,
        pricingDetails: {
          hasPrice: pricing.hasPrice,
          isDateFiltered: pricing.isDateFiltered,
          isValidForDates: pricing.isValidForDates,
          effectiveStartingPrice: pricing.effectiveStartingPrice,
          nights: pricing.nights,
          totalPrice: pricing.totalPrice,
          rateSource: pricing.rateSource,
          rateDescription: pricing.rateDescription,
          appliedPeriod: pricing.appliedPeriod,
          effectiveRooms: pricing.effectiveRooms,
        },
      };
    });

    return NextResponse.json({
      success: true,
      hotels: adminHotels,
      searchMeta: {
        checkIn: validCheckIn,
        checkOut: validCheckOut,
        nights,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      slug,
      city,
      hotelType,
      category,
      stars,
      distance,
      address,
      startingPrice,
      isContactPricing,
      priceValidFrom,
      priceValidUntil,
      image,
      gallery,
      description,
      amenities,
      rooms,
      isActive,
      featured,
      pricePeriods,
    } = body;

    if (!name || !city || !image) {
      return NextResponse.json({ error: "Name, city, and image are required" }, { status: 400 });
    }

    const contactPricing = Boolean(isContactPricing);
    let finalStartingPrice = contactPricing ? 0 : Number(startingPrice || 0);

    if (!contactPricing && finalStartingPrice <= 0 && Array.isArray(rooms) && rooms.length > 0) {
      const roomPrices = rooms.map((r: any) => Number(r.pricePerNight)).filter((p: number) => p > 0);
      if (roomPrices.length > 0) {
        finalStartingPrice = Math.min(...roomPrices);
      }
    }

    if (!contactPricing && finalStartingPrice <= 0) {
      return NextResponse.json({ error: "Enter a valid starting price or room tariffs, or choose contact for pricing" }, { status: 400 });
    }

    const validFrom = !contactPricing && isValidHotelDate(priceValidFrom) ? priceValidFrom : null;
    const validUntil = !contactPricing && isValidHotelDate(priceValidUntil) ? priceValidUntil : null;
    if (validFrom && validUntil && validUntil < validFrom) {
      return NextResponse.json({ error: "Price Valid Until date cannot be earlier than Price Valid From date" }, { status: 400 });
    }

    const generatedSlug = slug
      ? slug.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      : name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const hotel = await prisma.hotel.create({
      data: {
        name,
        slug: generatedSlug,
        city,
        hotelType: ["Economy", "Standard", "Deluxe", "Luxury"].includes(hotelType) ? hotelType : "Economy",
        category: ["Economy", "Executive Economy"].includes(category) ? category : "",
        stars: Number(stars || 5),
        distance: distance || "Near Haram",
        address: address || "",
        startingPrice: finalStartingPrice,
        isContactPricing: contactPricing,
        priceValidFrom: validFrom,
        priceValidUntil: validUntil,
        image,
        gallery: Array.isArray(gallery) ? gallery.slice(0, 6) : [],
        description: description || "",
        amenities: Array.isArray(amenities) ? amenities : [],
        isActive: isActive !== undefined ? isActive : true,
        featured: Boolean(featured),
        rooms: {
          create: !contactPricing && Array.isArray(rooms)
            ? rooms.map((r: any) => ({
                roomType: r.roomType,
                capacity: Number(r.capacity || 2),
                pricePerNight: Number(r.pricePerNight || startingPrice),
                hasKaabaView: Boolean(r.hasKaabaView),
              }))
            : [],
        },
        pricePeriods: {
          create: Array.isArray(pricePeriods)
            ? pricePeriods
                .filter((period: any) => isValidHotelDate(period.validFrom) && isValidHotelDate(period.validUntil))
                .filter((period: any) => Number(period.pricePerNight) > 0 && period.validUntil >= period.validFrom)
                .map((period: any) => ({
                  validFrom: period.validFrom,
                  validUntil: period.validUntil,
                  roomType: String(period.roomType || "").trim(),
                  pricePerNight: Number(period.pricePerNight),
                }))
            : [],
        },
      },
      include: {
        rooms: true,
        pricePeriods: { orderBy: { validFrom: "asc" } },
      },
    });

    return NextResponse.json({ success: true, hotel });
  } catch (error: any) {
    console.error("Create hotel error:", error);
    return NextResponse.json({ error: error?.message }, { status: 500 });
  }
}
