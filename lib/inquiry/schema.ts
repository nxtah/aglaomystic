import { z } from "zod";
import { normalizeIdPhone } from "@/lib/phone";

export const INQUIRY_TYPES = ["product", "consultation", "service", "general"] as const;
const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined);

export const inquirySchema = z
  .object({
    customerName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama terlalu panjang"),
    whatsappNumber: z.string().trim().transform((v, ctx) => {
      const n = normalizeIdPhone(v);
      if (!n) ctx.addIssue({ code: "custom", message: "Nomor WhatsApp tidak valid (contoh: 0812xxxxxxx)" });
      return n ?? "";
    }),
    email: z.string().trim().max(200).optional().transform((v) => v || undefined).pipe(z.email("Email tidak valid").optional()),
    inquiryType: z.enum(INQUIRY_TYPES),
    productSlug: opt(200),
    message: opt(1000),
    serviceArea: opt(200),
    address: opt(500),
    privacyConsent: z.literal(true, { error: "Anda harus menyetujui kebijakan privasi" }),
    submissionKey: z.uuid(),
    website: z.string().max(0).optional(), // honeypot
    sourcePath: opt(300),
    utmSource: opt(100),
    utmMedium: opt(100),
    utmCampaign: opt(100),
  })
  .superRefine((v, ctx) => {
    if (v.inquiryType === "service") {
      if (!v.serviceArea) ctx.addIssue({ code: "custom", path: ["serviceArea"], message: "Area wajib diisi untuk layanan offline" });
      if (!v.address) ctx.addIssue({ code: "custom", path: ["address"], message: "Alamat wajib diisi untuk layanan offline" });
    }
  });

export type InquiryInput = z.infer<typeof inquirySchema>;
export type InquiryState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> }
  | { status: "success"; inquiryId: number; whatsappUrl: string | null };
