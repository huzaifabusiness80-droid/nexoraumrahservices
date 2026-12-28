import nodemailer from "nodemailer";

export interface BookingEmailPayload {
  id: string;
  bookingNumber: string;
  serviceType: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  passportNumber?: string | null;
  nationality?: string | null;
  itemName?: string | null;
  route?: string | null;
  pickupLocation?: string | null;
  dropoffLocation?: string | null;
  pickupDate?: Date | string | null;
  returnDate?: Date | string | null;
  passengers?: number | null;
  luggageCount?: number | null;
  bedsRequired?: number | null;
  totalPrice?: number | null;
  currency?: string | null;
  status?: string | null;
  customerNotes?: string | null;
}

const SERVICE_LABELS: Record<string, { label: string; reviewPath: string }> = {
  UMRAH_TRANSPORT: { label: "Umrah VIP Transport", reviewPath: "/services/umrah-transport" },
  UMRAH_HOTEL: { label: "Umrah Hotel Stay", reviewPath: "/services/umrah-hotels" },
  UMRAH_ZIYARAT: { label: "Umrah Ziyarat Tour", reviewPath: "/services/umrah-ziyarat" },
  UAE_CITY_TOUR: { label: "UAE City Tour", reviewPath: "/services/uae-city-tours" },
  DESERT_SAFARI: { label: "UAE Desert Safari", reviewPath: "/services/uae-desert-safari" },
  CAR_RENTAL: { label: "UAE Car Rental", reviewPath: "/services/uae-car-rental" },
};

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function getFromAddress(): string {
  return (
    process.env.SMTP_FROM ||
    `"Nexora Journeys" <${process.env.SMTP_USER || "noreply@nexorajourneys.com"}>`
  );
}

function getAdminEmailAddress(): string {
  return (
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    process.env.SMTP_USER ||
    "nexorajourneys@gmail.com"
  );
}

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://nexorajourneys.com").replace(/\/+$/, "");
}

function formatDateDisplay(value?: Date | string | null): string {
  if (!value) return "To be confirmed";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "To be confirmed";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export async function sendBookingConfirmationEmail(
  booking: BookingEmailPayload
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!booking.customerEmail) {
    return { sent: false, skipped: true };
  }
  if (!isEmailConfigured()) {
    console.warn("[Email] SMTP_HOST / SMTP_USER / SMTP_PASS not configured. Skipping confirmation email.");
    return { sent: false, skipped: true };
  }

  const serviceInfo = SERVICE_LABELS[booking.serviceType] || {
    label: booking.serviceType.replaceAll("_", " "),
    reviewPath: "/",
  };
  const siteUrl = getSiteUrl();
  const priceText =
    booking.totalPrice && booking.totalPrice > 0
      ? `${booking.currency || "SAR"} ${booking.totalPrice.toLocaleString()}`
      : "To be confirmed by concierge";

  const html = `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#f8f8f5; padding:32px 16px; color:#18181b;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e4e4e7; border-radius:12px; overflow:hidden;">
      <div style="background:#0d1017; padding:28px 32px; text-align:center; border-bottom:3px solid #c5a059;">
        <p style="margin:0; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#c5a059; font-weight:700;">Nexora Journeys</p>
        <h1 style="margin:8px 0 0; font-size:22px; color:#ffffff; font-weight:700;">Booking Request Confirmed</h1>
      </div>

      <div style="padding:28px 32px;">
        <p style="margin:0 0 16px; font-size:15px;">Assalamu Alaikum <strong>${booking.customerName}</strong>,</p>
        <p style="margin:0 0 22px; font-size:14px; line-height:1.6; color:#3f3f46;">
          Thank you for choosing <strong>Nexora Journeys</strong>. Your booking has been received and our dispatch concierge team is coordinating your arrangements.
        </p>

        <div style="background:#faf6ed; border:1px solid #e8dcbf; border-radius:8px; padding:18px 20px; margin-bottom:24px;">
          <p style="margin:0 0 8px; font-size:11px; text-transform:uppercase; letter-spacing:1.5px; color:#9f7d3b; font-weight:700;">Booking Summary</p>
          <table style="width:100%; border-collapse:collapse; font-size:13px;">
            <tr><td style="padding:5px 0; color:#52525b;">Reference:</td><td style="padding:5px 0; font-weight:700; text-align:right;">${booking.bookingNumber}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Service:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${serviceInfo.label}</td></tr>
            ${booking.itemName ? `<tr><td style="padding:5px 0; color:#52525b;">Selection:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.itemName}</td></tr>` : ""}
            ${booking.route ? `<tr><td style="padding:5px 0; color:#52525b;">Route:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.route}</td></tr>` : ""}
            ${booking.pickupLocation ? `<tr><td style="padding:5px 0; color:#52525b;">Pickup:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.pickupLocation}</td></tr>` : ""}
            ${booking.dropoffLocation ? `<tr><td style="padding:5px 0; color:#52525b;">Drop-off:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.dropoffLocation}</td></tr>` : ""}
            <tr><td style="padding:5px 0; color:#52525b;">Start / Check-in:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${formatDateDisplay(booking.pickupDate)}</td></tr>
            ${booking.returnDate ? `<tr><td style="padding:5px 0; color:#52525b;">Return / Check-out:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${formatDateDisplay(booking.returnDate)}</td></tr>` : ""}
            <tr><td style="padding:5px 0; color:#52525b;">Total Rate:</td><td style="padding:5px 0; font-weight:700; color:#9f7d3b; text-align:right;">${priceText}</td></tr>
          </table>
        </div>

        <div style="text-align:center; margin:24px 0 8px;">
          <a href="${siteUrl}/portal/bookings" style="display:inline-block; background:#c5a059; color:#ffffff; text-decoration:none; padding:12px 26px; border-radius:6px; font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:1px;">
            Track My Booking
          </a>
        </div>
      </div>

      <div style="background:#f4f4f5; padding:18px 32px; text-align:center; font-size:12px; color:#71717a;">
        Need urgent assistance? WhatsApp our 24/7 concierge at <strong>+44 7882 749006</strong><br/>
        &copy; Nexora Journeys. Serving the Guests of Ar-Rahman.
      </div>
    </div>
  </div>`;

  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmailAddress();

    const adminHtml = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#f8f8f5; padding:28px 16px; color:#18181b;">
      <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e4e4e7; border-radius:12px; overflow:hidden;">
        <div style="background:#0d1017; padding:24px 28px; border-bottom:3px solid #c5a059;">
          <p style="margin:0; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#c5a059; font-weight:700;">Nexora Admin Alert</p>
          <h1 style="margin:6px 0 0; font-size:20px; color:#ffffff; font-weight:700;">New Booking Received (${booking.bookingNumber})</h1>
        </div>
        <div style="padding:24px 28px; font-size:13px; line-height:1.6;">
          <table style="width:100%; border-collapse:collapse;">
            <tr><td style="padding:5px 0; color:#52525b;">Customer:</td><td style="padding:5px 0; font-weight:700; text-align:right;">${booking.customerName}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Phone / WhatsApp:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.customerPhone || "-"}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Email:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.customerEmail || "-"}</td></tr>
            ${booking.passportNumber ? `<tr><td style="padding:5px 0; color:#52525b;">Passport:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.passportNumber}</td></tr>` : ""}
            ${booking.nationality ? `<tr><td style="padding:5px 0; color:#52525b;">Nationality:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.nationality}</td></tr>` : ""}
            <tr><td style="padding:5px 0; color:#52525b;">Service:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${serviceInfo.label}</td></tr>
            ${booking.itemName ? `<tr><td style="padding:5px 0; color:#52525b;">Selection:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.itemName}</td></tr>` : ""}
            ${booking.route ? `<tr><td style="padding:5px 0; color:#52525b;">Route:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.route}</td></tr>` : ""}
            ${booking.pickupLocation ? `<tr><td style="padding:5px 0; color:#52525b;">Pickup:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.pickupLocation}</td></tr>` : ""}
            ${booking.dropoffLocation ? `<tr><td style="padding:5px 0; color:#52525b;">Drop-off:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.dropoffLocation}</td></tr>` : ""}
            <tr><td style="padding:5px 0; color:#52525b;">Start / Check-in:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${formatDateDisplay(booking.pickupDate)}</td></tr>
            ${booking.returnDate ? `<tr><td style="padding:5px 0; color:#52525b;">Return / Check-out:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${formatDateDisplay(booking.returnDate)}</td></tr>` : ""}
            <tr><td style="padding:5px 0; color:#52525b;">Guests / Passengers:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.passengers || 1}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Total Price:</td><td style="padding:5px 0; font-weight:700; color:#9f7d3b; text-align:right;">${priceText}</td></tr>
            ${booking.customerNotes ? `<tr><td style="padding:5px 0; color:#52525b;">Notes:</td><td style="padding:5px 0; text-align:right;">${booking.customerNotes}</td></tr>` : ""}
          </table>
          <div style="text-align:center; margin-top:22px;">
            <a href="${siteUrl}/admin/bookings" style="display:inline-block; background:#c5a059; color:#ffffff; text-decoration:none; padding:11px 24px; border-radius:6px; font-size:12px; font-weight:700; text-transform:uppercase;">
              Open Admin Bookings
            </a>
          </div>
        </div>
      </div>
    </div>`;

    await Promise.all([
      transporter.sendMail({
        from: getFromAddress(),
        to: booking.customerEmail,
        subject: `Booking Confirmed (${booking.bookingNumber}) — Nexora Journeys`,
        html,
      }),
      transporter.sendMail({
        from: getFromAddress(),
        to: adminEmail,
        subject: `New Booking (${booking.bookingNumber}) — ${booking.customerName} | ${serviceInfo.label}`,
        html: adminHtml,
      }),
    ]);
    return { sent: true };
  } catch (err: any) {
    console.error("[Email] Confirmation send failed:", err);
    return { sent: false, error: err?.message || "Failed to send confirmation email" };
  }
}

export async function sendBookingReviewRequestEmail(
  booking: BookingEmailPayload
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!booking.customerEmail) {
    return { sent: false, skipped: true };
  }
  if (!isEmailConfigured()) {
    console.warn("[Email] SMTP_HOST / SMTP_USER / SMTP_PASS not configured. Skipping review email.");
    return { sent: false, skipped: true };
  }

  const serviceInfo = SERVICE_LABELS[booking.serviceType] || {
    label: booking.serviceType.replaceAll("_", " "),
    reviewPath: "/",
  };
  const siteUrl = getSiteUrl();
  const reviewUrl = `${siteUrl}${serviceInfo.reviewPath}`;

  const html = `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#f8f8f5; padding:32px 16px; color:#18181b;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e4e4e7; border-radius:12px; overflow:hidden;">
      <div style="background:#0d1017; padding:28px 32px; text-align:center; border-bottom:3px solid #c5a059;">
        <p style="margin:0; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#c5a059; font-weight:700;">Nexora Journeys</p>
        <h1 style="margin:8px 0 0; font-size:22px; color:#ffffff; font-weight:700;">How Was Your Journey With Us?</h1>
      </div>

      <div style="padding:28px 32px;">
        <p style="margin:0 0 16px; font-size:15px;">Assalamu Alaikum <strong>${booking.customerName}</strong>,</p>
        <p style="margin:0 0 18px; font-size:14px; line-height:1.6; color:#3f3f46;">
          We hope your <strong>${booking.itemName || serviceInfo.label}</strong> experience (Ref: <strong>${booking.bookingNumber}</strong>) was peaceful and comfortable.
        </p>
        <p style="margin:0 0 24px; font-size:14px; line-height:1.6; color:#3f3f46;">
          Your feedback helps fellow pilgrims and travelers choose with confidence. Please take 30 seconds to share your rating and review on our website.
        </p>

        <div style="text-align:center; margin:24px 0;">
          <a href="${reviewUrl}" style="display:inline-block; background:#c5a059; color:#ffffff; text-decoration:none; padding:14px 30px; border-radius:6px; font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:1px;">
            ★ Leave Your Review
          </a>
        </div>
      </div>

      <div style="background:#f4f4f5; padding:18px 32px; text-align:center; font-size:12px; color:#71717a;">
        JazakAllahu Khayran for traveling with <strong>Nexora Journeys</strong>.<br/>
        24/7 Concierge: +44 7882 749006
      </div>
    </div>
  </div>`;

  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmailAddress();

    const adminEndedHtml = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#f8f8f5; padding:28px 16px; color:#18181b;">
      <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e4e4e7; border-radius:12px; overflow:hidden;">
        <div style="background:#0d1017; padding:24px 28px; border-bottom:3px solid #c5a059;">
          <p style="margin:0; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#c5a059; font-weight:700;">Nexora Admin Alert</p>
          <h1 style="margin:6px 0 0; font-size:20px; color:#ffffff; font-weight:700;">Booking Days Ended — Review Request Sent</h1>
        </div>
        <div style="padding:24px 28px; font-size:13px; line-height:1.6;">
          <p style="margin:0 0 14px;">This guest's booking period has finished and an automatic review request email has been sent to them.</p>
          <table style="width:100%; border-collapse:collapse;">
            <tr><td style="padding:5px 0; color:#52525b;">Booking Ref:</td><td style="padding:5px 0; font-weight:700; text-align:right;">${booking.bookingNumber}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Customer:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.customerName}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Phone / WhatsApp:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.customerPhone || "-"}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Email:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.customerEmail}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Service:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${booking.itemName || serviceInfo.label}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">Start Date:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${formatDateDisplay(booking.pickupDate)}</td></tr>
            <tr><td style="padding:5px 0; color:#52525b;">End Date:</td><td style="padding:5px 0; font-weight:600; text-align:right;">${formatDateDisplay(booking.returnDate || booking.pickupDate)}</td></tr>
          </table>
          <div style="text-align:center; margin-top:22px;">
            <a href="${siteUrl}/admin/bookings" style="display:inline-block; background:#c5a059; color:#ffffff; text-decoration:none; padding:11px 24px; border-radius:6px; font-size:12px; font-weight:700; text-transform:uppercase;">
              View Booking in Admin
            </a>
          </div>
        </div>
      </div>
    </div>`;

    await Promise.all([
      transporter.sendMail({
        from: getFromAddress(),
        to: booking.customerEmail,
        subject: `Share Your Feedback (${booking.bookingNumber}) — Nexora Journeys`,
        html,
      }),
      transporter.sendMail({
        from: getFromAddress(),
        to: adminEmail,
        subject: `Booking Completed / Days Ended (${booking.bookingNumber}) — ${booking.customerName}`,
        html: adminEndedHtml,
      }),
    ]);
    return { sent: true };
  } catch (err: any) {
    console.error("[Email] Review request send failed:", err);
    return { sent: false, error: err?.message || "Failed to send review email" };
  }
}
