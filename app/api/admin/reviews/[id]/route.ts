import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { adminReply, isApproved, showOnHome } = body;

    const data: any = {};
    if (adminReply !== undefined) {
      const trimmed = typeof adminReply === "string" ? adminReply.trim() : "";
      data.adminReply = trimmed || null;
      data.repliedAt = trimmed ? new Date() : null;
    }
    if (typeof isApproved === "boolean") data.isApproved = isApproved;
    if (typeof showOnHome === "boolean") data.showOnHome = showOnHome;

    const updated = await prisma.serviceReview.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, review: updated });
  } catch (error: any) {
    console.error("PATCH /api/admin/reviews/[id] error:", error);
    return NextResponse.json({ error: error?.message || "Failed to update review" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.serviceReview.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/admin/reviews/[id] error:", error);
    return NextResponse.json({ error: error?.message || "Failed to delete review" }, { status: 500 });
  }
}
