"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { getStorefront } from "@/features/storefront/server/context";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { paymentMethods, storeInfo } from "./ams";

/**
 * Storefront Server Actions (visitors): orders, customer login, newsletter
 * and contact form. They call AMS server-side with the store's keys; the
 * customer's AMS token is kept in an httpOnly cookie.
 */
const CUSTOMER_COOKIE = "akaar_customer";
const PHONE = /^(?:\+?88)?(01[3-9]\d{8})$/;

/** Not a union: the root tsconfig is non-strict and can't narrow one. */
export type ActionResult<T = undefined> = { ok: boolean; data?: T; message?: string; error?: string; fieldErrors?: Record<string, string> };

async function amsPost(path: string, body: unknown, { auth = false } = {}): Promise<{ ok: boolean; status: number; json: Record<string, unknown> }> {
  const store = await getStorefront();
  if (!store.ams.baseUrl || !store.ams.publicKey) return { ok: false, status: 0, json: { message: "This store is not connected to AMS yet." } };
  const headers: Record<string, string> = { Accept: "application/json", "Content-Type": "application/json", AmsPublicKey: store.ams.publicKey, lang: "en" };
  if (auth) {
    const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  try {
    const res = await fetch(`${store.ams.baseUrl.replace(/\/+$/, "")}/${path}`, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(20_000), cache: "no-store" });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return { ok: res.ok && json.status !== false, status: res.status, json };
  } catch {
    return { ok: false, status: 0, json: { message: "Couldn't reach the store server. Try again." } };
  }
}

async function amsGetAuth(path: string): Promise<Record<string, unknown> | null> {
  const store = await getStorefront();
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!token || !store.ams.baseUrl) return null;
  try {
    const res = await fetch(`${store.ams.baseUrl.replace(/\/+$/, "")}/${path}`, {
      headers: { Accept: "application/json", AmsPublicKey: store.ams.publicKey, Authorization: `Bearer ${token}`, lang: "en" },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

const message = (json: Record<string, unknown>, fallback: string) => (typeof json.message === "string" && json.message ? json.message : fallback);

async function limited(key: string, max: number, seconds: number) {
  return !rateLimit(`${key}:${await clientIp()}`, max, seconds).ok;
}

// ---- Newsletter & contact ----------------------------------------------------------

export async function subscribeNewsletterAction(email: string): Promise<ActionResult> {
  const parsed = z.email().safeParse(email.trim());
  if (!parsed.success) return { ok: false, error: "Enter a valid email" };
  if (await limited("newsletter", 5, 600)) return { ok: false, error: "Too many attempts. Try again later." };
  const res = await amsPost("newsletter", { email: parsed.data });
  return res.ok ? { ok: true } : { ok: false, error: message(res.json, "Couldn't subscribe. Try again.") };
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.union([z.literal(""), z.email("Enter a valid email")]),
  phone: z.string().trim().regex(PHONE, "Enter a valid phone number"),
  subject: z.string().trim().max(120).default(""),
  message: z.string().trim().min(5, "Write a message").max(2000),
});

export async function sendContactMessageAction(input: Record<string, string>): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return { ok: false, error: "Check the form", fieldErrors };
  }
  if (await limited("contact", 5, 600)) return { ok: false, error: "Too many messages. Try again later." };
  const res = await amsPost("contact-message", parsed.data);
  return res.ok ? { ok: true } : { ok: false, error: message(res.json, "Couldn't send the message. Try again.") };
}

// ---- Customer login (OTP via AMS) -----------------------------------------------------

export async function requestOtpAction(phone: string): Promise<ActionResult> {
  const m = PHONE.exec(phone.trim());
  if (!m) return { ok: false, error: "Enter a valid phone number, e.g. 01712345678" };
  if (await limited("otp", 5, 900)) return { ok: false, error: "Too many attempts. Try again in a few minutes." };
  const res = await amsPost("login-phone", { phone_no: m[1], country: "Bangladesh" });
  return res.ok ? { ok: true, message: message(res.json, "We sent a code to your phone.") } : { ok: false, error: message(res.json, "Couldn't send the code.") };
}

export async function verifyOtpAction(phone: string, code: string): Promise<ActionResult> {
  const m = PHONE.exec(phone.trim());
  if (!m || !/^\d{4,6}$/.test(code.trim())) return { ok: false, error: "Enter the code from the SMS" };
  if (await limited("otp-verify", 10, 900)) return { ok: false, error: "Too many attempts. Try again in a few minutes." };
  const res = await amsPost("verify-otp", { phone_no: m[1], country: "Bangladesh", code: code.trim() });
  const token = typeof res.json.token === "string" ? res.json.token : null;
  if (!res.ok || !token) return { ok: false, error: message(res.json, "Wrong or expired code") };
  (await cookies()).set(CUSTOMER_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return { ok: true };
}

export async function customerLogoutAction(): Promise<ActionResult> {
  (await cookies()).delete(CUSTOMER_COOKIE);
  return { ok: true };
}

export type CustomerOrder = { id: string; invoice: string; date: string; status: string; total: number; payment: string };
export type Customer = { name: string; phone: string; email: string; address: string };

/** The logged-in customer and their orders, or null when signed out. */
export async function customerAccountAction(): Promise<{ customer: Customer; orders: CustomerOrder[] } | null> {
  const user = await amsGetAuth("user");
  const u = user && typeof user.data === "object" && user.data ? (user.data as Record<string, unknown>) : null;
  if (!u) return null;
  const ordersJson = await amsGetAuth("order");
  const raw = ordersJson?.data;
  const list = Array.isArray(raw) ? raw : raw && typeof raw === "object" && Array.isArray((raw as { data?: unknown }).data) ? ((raw as { data: unknown[] }).data) : [];
  const str = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
  return {
    customer: { name: str(u.name), phone: str(u.phone) || str(u.phone_no), email: str(u.email), address: str(u.address) },
    orders: list
      .filter((o): o is Record<string, unknown> => typeof o === "object" && o !== null)
      .map((o) => ({ id: str(o.id), invoice: str(o.invoice_no), date: str(o.sale_date) || str(o.created_at), status: str(o.status), total: Number(o.total_amount) || 0, payment: str(o.payment_type) })),
  };
}

// ---- Checkout ------------------------------------------------------------------------

const lineSchema = z.object({ variantId: z.number().int().positive(), quantity: z.number().int().min(1).max(999), price: z.number().min(0) });

const orderSchema = z.object({
  lines: z.array(lineSchema).min(1, "Your cart is empty").max(100),
  fields: z.record(z.string(), z.string().max(1000)),
  area: z.enum(["inside dhaka", "sub dhaka", "outside dhaka"]),
});

export type PlaceOrderResult = ActionResult<{ invoice: string; id: string }>;

/** Places a cash-on-delivery order in AMS (guest or logged-in customer). */
export async function placeOrderAction(input: z.input<typeof orderSchema>): Promise<PlaceOrderResult> {
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check your order" };
  const { lines, fields, area } = parsed.data;

  const errors: Record<string, string> = {};
  const name = (fields.name ?? "").trim();
  const phoneMatch = PHONE.exec((fields.phone ?? "").trim());
  const address = (fields.address ?? "").trim();
  if (name.length < 2) errors.name = "Enter your name";
  if (!phoneMatch) errors.phone = "Enter a valid phone number, e.g. 01712345678";
  if (address.length < 5) errors.address = "Enter your full address";
  if (fields.email && !z.email().safeParse(fields.email.trim()).success) errors.email = "Enter a valid email";
  if (Object.keys(errors).length) return { ok: false, error: "Check the highlighted fields", fieldErrors: errors };
  if (await limited("order", 10, 600)) return { ok: false, error: "Too many orders from this device. Try again later." };

  const [info, methods] = await Promise.all([storeInfo(), paymentMethods()]);
  const subtotal = lines.reduce((n, l) => n + l.price * l.quantity, 0);
  const charge = area === "inside dhaka" ? info.insideDhakaCharge : area === "sub dhaka" ? info.subDhakaCharge || info.outsideDhakaCharge : info.outsideDhakaCharge;
  const free = info.freeDeliveryLimit > 0 && subtotal >= info.freeDeliveryLimit;
  const deliveryCharge = free ? 0 : charge;
  const cod = methods.find((m) => m.key.toLowerCase() === "cod") ?? { key: "COD", title: "Cash on delivery", icon: "" };

  const city = (fields.city ?? "").trim();
  const fullAddress = city ? `${address}, ${city}` : address;
  const extra = Object.entries(fields)
    .filter(([k, v]) => !["name", "phone", "address", "city", "email", "alt_phone", "note"].includes(k) && v.trim())
    .map(([k, v]) => `${k.replace(/^custom_\d+$/, "Info")}: ${v.trim()}`);
  const note = [fields.note?.trim(), fields.email?.trim() ? `Email: ${fields.email.trim()}` : "", ...extra].filter(Boolean).join("\n");
  const altPhone = PHONE.exec((fields.alt_phone ?? "").trim())?.[1] ?? phoneMatch![1];

  const loggedIn = !!(await cookies()).get(CUSTOMER_COOKIE)?.value;
  const order = {
    name,
    alt_name: name,
    phone: phoneMatch![1],
    alt_phone: altPhone,
    address: fullAddress,
    alt_address: fullAddress,
    order_items: lines.map((l) => ({ barcode_id: l.variantId, quantity: l.quantity, price: l.price })),
    payment_method: cod,
    payment_type: "COD",
    delivery_type: deliveryCharge ? area : "free delivery",
    delivery_charge: deliveryCharge,
    coupon: null as string | null,
    coupon_discount: 0,
    subtotal,
    after_discount: subtotal,
    grand_total: subtotal + deliveryCharge,
    paymentOption: "no_payment",
    note,
  };
  const res = await amsPost(loggedIn ? "checkout" : "guest-checkout", order, { auth: loggedIn });
  const sale = res.json.sale && typeof res.json.sale === "object" ? (res.json.sale as Record<string, unknown>) : null;
  if (!res.ok || !sale) return { ok: false, error: message(res.json, "Couldn't place the order. Please try again or call us.") };
  return { ok: true, data: { invoice: String(sale.invoice_no ?? ""), id: String(sale.id ?? "") } };
}
