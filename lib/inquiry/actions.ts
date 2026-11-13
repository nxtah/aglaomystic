"use server";

import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { analyticsEvents, customers, inquiries, products } from "@/lib/db/schema";
import { rateLimit } from "@/lib/rate-limit";
import { readSettings } from "@/lib/settings";
import { inquirySchema, type InquiryState } from "./schema";
import { buildWhatsAppUrl } from "./whatsapp";

async function waNumber() {
  return (await readSettings()).whatsappNumber || process.env.WHATSAPP_NUMBER;
}

export async function submitInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`inquiry:${ip}`, 5, 10 * 60_000))
    return { status: "error", message: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." };

  const raw = Object.fromEntries(formData);
  // Honeypot terisi: pura-pura sukses tanpa menyimpan.
  if (raw.website) return { status: "success", inquiryId: 0, whatsappUrl: null };
  const parsed = inquirySchema.safeParse({ ...raw, privacyConsent: raw.privacyConsent === "on" });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0] ?? "form")] ??= i.message;
    return { status: "error", message: "Periksa kembali isian Anda.", fieldErrors };
  }
  const v = parsed.data;

  try {
    const product = v.productSlug
      ? (await db.select({ id: products.id, name: products.name }).from(products).where(and(eq(products.slug, v.productSlug), eq(products.status, "published"))).limit(1))[0]
      : undefined;

    const result = await db.transaction(async (tx) => {
      const [customer] = await tx
        .insert(customers)
        .values({ name: v.customerName, whatsappNumber: v.whatsappNumber, email: v.email })
        .onConflictDoUpdate({ target: customers.whatsappNumber, set: { name: v.customerName, email: v.email } })
        .returning({ id: customers.id });

      const [created] = await tx
        .insert(inquiries)
        .values({
          submissionKey: v.submissionKey,
          customerId: customer.id,
          customerName: v.customerName,
          whatsappNumber: v.whatsappNumber,
          email: v.email,
          inquiryType: v.inquiryType,
          productId: product?.id,
          message: v.message,
          serviceArea: v.inquiryType === "service" ? v.serviceArea : undefined,
          address: v.inquiryType === "service" ? v.address : undefined,
          privacyConsent: true,
          sourcePath: v.sourcePath,
          utmSource: v.utmSource,
          utmMedium: v.utmMedium,
          utmCampaign: v.utmCampaign,
        })
        .onConflictDoNothing({ target: inquiries.submissionKey })
        .returning({ id: inquiries.id });

      if (!created) {
        // Submit ganda dengan kunci sama: kembalikan inquiry yang sudah ada.
        const [existing] = await tx.select({ id: inquiries.id }).from(inquiries).where(eq(inquiries.submissionKey, v.submissionKey));
        return existing.id;
      }
      await tx.insert(analyticsEvents).values({
        eventName: "inquiry_form_submitted",
        path: v.sourcePath,
        inquiryId: created.id,
        productId: product?.id,
        utmSource: v.utmSource,
        utmMedium: v.utmMedium,
        utmCampaign: v.utmCampaign,
      });
      return created.id;
    });

    return {
      status: "success",
      inquiryId: result,
      whatsappUrl: buildWhatsAppUrl(await waNumber(), { inquiryId: result, name: v.customerName, type: v.inquiryType, productName: product?.name, message: v.message }),
    };
  } catch (e) {
    console.error("submitInquiry gagal", e);
    return { status: "error", message: "Gagal menyimpan permintaan. Silakan coba lagi." };
  }
}

/** Klik tombol WhatsApp dicatat terpisah dari pengiriman form. */
export async function trackWhatsAppClick(inquiryId: number, placement: string) {
  if (!Number.isInteger(inquiryId) || inquiryId <= 0) return;
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`click:${ip}`, 20, 10 * 60_000)) return;
  const [inq] = await db.select({ id: inquiries.id, productId: inquiries.productId }).from(inquiries).where(eq(inquiries.id, inquiryId));
  if (!inq) return;
  await db.insert(analyticsEvents).values({ eventName: "whatsapp_cta_click", placement: placement.slice(0, 50), inquiryId: inq.id, productId: inq.productId });
}
