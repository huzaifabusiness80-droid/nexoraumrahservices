import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token") || "";

    const existing = await prisma.serviceReview.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    if (!token || !existing.authorToken || existing.authorToken !== token) {
      return NextResponse.json({ error: "Not authorized to remove this review" }, { status: 403 });
    }

    await prisma.serviceReview.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/reviews/[id] error:", error);
    return NextResponse.json({ error: error?.message || "Failed to remove review" }, { status: 500 });
  }
}
