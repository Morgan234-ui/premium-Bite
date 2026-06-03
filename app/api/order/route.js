// app/api/order/route.js
// Next.js App Router API Route Handler

import { NextResponse } from "next/server";

const BUSINESS_EMAIL = "edachemorgan10@gmail.com";
const BUSINESS_PHONE = "08126201628";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, phone, email, food, location, instructions } = body;

    // --- Validation ---
    if (
      !name?.trim() ||
      !phone?.trim() ||
      !email?.trim() ||
      !food ||
      !location?.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    const orderTime = new Date().toLocaleString();

    // --- Email to Business ---
    const businessEmailBody = `
NEW ORDER RECEIVED

Customer Name: ${name}
Phone Number: ${phone}
Email: ${email}
Order Item: ${food}
Delivery Location: ${location}
Special Instructions: ${instructions || "None"}

Order Time: ${orderTime}
    `.trim();

    // send email to business in background to avoid delaying response
    setImmediate(() => {
      sendEmail({
        to: BUSINESS_EMAIL,
        subject: `New Order from ${name}`,
        body: businessEmailBody,
      }).catch((err) =>
        console.error("Background sendEmail (business) failed:", err)
      );
    });

    // SMS sending removed (Twilio integration removed)

    // --- Confirmation Email to Customer ---
    const confirmationBody = `
Hello ${name},

Thank you for ordering with MimiRichies Bite!

Order Details:
- Item: ${food}
- Delivery Location: ${location}
- Order Time: ${orderTime}

We will prepare your order and deliver it shortly.
For inquiries, contact us at:
📱 ${BUSINESS_PHONE}
📧 ${BUSINESS_EMAIL}

Thank you for choosing MimiRichies Bite!
    `.trim();

    // send confirmation email to customer in background
    setImmediate(() => {
      sendEmail({
        to: email,
        subject: "Order Confirmation - MimiRichies Bite",
        body: confirmationBody,
      }).catch((err) =>
        console.error("Background sendEmail (customer) failed:", err)
      );
    });

    return NextResponse.json({
      success: true,
      message: `Thank you, ${name}! Your order for ${food} has been received. We'll deliver to ${location} soon. Check your email for confirmation.`,
    });
  } catch (error) {
    console.error("Order processing error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.length >= 10;
}

import nodemailer from "nodemailer";

/**
 * Send an email using Nodemailer (SMTP)
 * Configure your SMTP credentials below.
 */
async function sendEmail({ to, subject, body }) {
  // Replace with your SMTP credentials
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST, // e.g., 'smtp.gmail.com'
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 465,
    secure: true, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER, // SMTP username
      pass: process.env.SMTP_PASS, // SMTP password or app password
    },
  });

  // Send mail without an extra verify handshake to reduce latency.
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text: body,
    });
  } catch (sendErr) {
    console.error("Error sending email:", sendErr, { to, subject });
    throw sendErr;
  }
}

// Twilio SMS functionality removed.
