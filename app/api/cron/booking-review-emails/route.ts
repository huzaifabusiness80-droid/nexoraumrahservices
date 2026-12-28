import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { sendBookingReviewRequestEmail } from "@/lib/email";

async function processDueReviewEmails() {
  const now = new Date();

  const dueBookings = await prisma.booking.findMany({
    where: {
      customerEmail: { not: null },
      reviewEmailSentAt: null,
      status: { not: "CANCELLED" },
      OR: [
        { returnDate: { lt: now } },
        {
          AND: [
            { returnDate: null },
            { pickupDate: { lt: now } },
          ],
        },
        { status: "COMPLETED" },
      ],
    },
    take: 50,
    orderBy: { createdAt: "asc" },
  });

  let sentCount = 0;
  let skippedCount = 0;

  for (const booking of dueBookings) {
    if (!booking.customerEmail) {
      skippedCount += 1;
      continue;
    }

    const result = await sendBookingReviewRequestEmail(booking);
    if (result.sent) {
      await prisma.booking.update({
        where: { id: booking.id },
        data: { reviewEmailSentAt: new Date() },
      });
      sentCount += 1;
    } else {
      skippedCount += 1;
    }
  }

  return {
    checked: dueBookings.length,
    sent: sentCount,
    skipped: skippedCount,
  };
}

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const isCronAuthorized = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);
  const isAdmin = Boolean(await getCurrentAdmin());

  if (!isCronAuthorized && !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await processDueReviewEmails();
    return NextResponse.json({ success: true, ...summary });
  } catch (error: any) {
    console.error("Booking review cron error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process review emails" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
