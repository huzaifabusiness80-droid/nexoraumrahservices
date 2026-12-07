import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const serviceType = searchParams.get("serviceType") || "";
    const search = searchParams.get("search") || "";

    const where: any = {};
    if (serviceType && serviceType !== "ALL") {
      where.serviceType = serviceType;
    }
    if (search.trim()) {
      where.OR = [
        { itemName: { contains: search.trim(), mode: "insensitive" } },
        { customerName: { contains: search.trim(), mode: "insensitive" } },
        { comment: { contains: search.trim(), mode: "insensitive" } },
      ];
    }

    const reviews = await prisma.serviceReview.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, reviews });
  } catch (error: any) {
    console.error("GET /api/admin/reviews error:", error);
    return NextResponse.json({ error: error?.message || "Failed to load reviews" }, { status: 500 });
  }
}
