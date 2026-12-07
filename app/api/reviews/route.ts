import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const serviceType = searchParams.get("serviceType") || "";
    const itemSlug = searchParams.get("itemSlug") || "";
    const home = searchParams.get("home") === "true";
    const token = searchParams.get("token") || "";

    const where: any = { isApproved: true };
    if (home) {
      where.showOnHome = true;
    } else {
      if (serviceType) where.serviceType = serviceType;
      if (itemSlug) where.itemSlug = itemSlug;
    }

    const reviews = await prisma.serviceReview.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: home ? 20 : 100,
    });

    const safeReviews = reviews.map((r) => ({
      id: r.id,
      serviceType: r.serviceType,
      itemSlug: r.itemSlug,
      itemName: r.itemName,
      customerName: r.customerName,
      customerRole: r.customerRole,
      rating: r.rating,
      comment: r.comment,
      adminReply: r.adminReply,
      repliedAt: r.repliedAt,
      createdAt: r.createdAt,
      canDelete: Boolean(token && r.authorToken && r.authorToken === token),
    }));

    return NextResponse.json({ success: true, reviews: safeReviews });
  } catch (error: any) {
    console.error("GET /api/reviews error:", error);
    return NextResponse.json({ error: error?.message || "Failed to load reviews" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      serviceType,
      itemSlug,
      itemName,
      customerName,
      customerRole,
      rating,
      comment,
      authorToken,
    } = body;

    if (!serviceType || !itemSlug || !itemName || !customerName?.trim() || !comment?.trim()) {
      return NextResponse.json(
        { error: "Name and review comment are required." },
        { status: 400 }
      );
    }

    const numericRating = Math.min(5, Math.max(1, Math.round(Number(rating || 5))));

    const created = await prisma.serviceReview.create({
      data: {
        serviceType: String(serviceType),
        itemSlug: String(itemSlug),
        itemName: String(itemName),
        customerName: String(customerName).trim().slice(0, 80),
        customerRole: customerRole ? String(customerRole).trim().slice(0, 80) : null,
        rating: numericRating,
        comment: String(comment).trim().slice(0, 1500),
        authorToken: authorToken ? String(authorToken).slice(0, 120) : null,
        isApproved: true,
        showOnHome: true,
      },
    });

    return NextResponse.json({
      success: true,
      review: {
        id: created.id,
        serviceType: created.serviceType,
        itemSlug: created.itemSlug,
        itemName: created.itemName,
        customerName: created.customerName,
        customerRole: created.customerRole,
        rating: created.rating,
        comment: created.comment,
        adminReply: created.adminReply,
        repliedAt: created.repliedAt,
        createdAt: created.createdAt,
        canDelete: true,
      },
    });
  } catch (error: any) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: error?.message || "Failed to submit review" }, { status: 500 });
  }
}
