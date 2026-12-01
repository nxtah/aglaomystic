"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { customers, inquiries, products } from "@/lib/db/schema";
import { normalizeIdPhone } from "@/lib/phone";
import { SOURCES } from "./labels";

const status = z.enum(["new", "contacted", "follow_up", "converted", "closed", "spam"]);
const schema = z.object({ status, adminNotes: z.string().max(3000).optional() });
export type LeadState = { saved?: boolean; error?: string; fieldErrors?: Record<string, string> };

export async function updateLead(id: number, _: LeadState, fd: FormData): Promise<LeadState> {
  await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Status tidak valid." };
  await db.update(inquiries).set({ status: p.data.status, adminNotes: p.data.adminNotes?.trim() || null }).where(eq(inquiries.id, id));
  revalidatePath("/admin/leads", "layout");
  return { saved: true };
}

const text = (n: number) => z.string().trim().max(n).optional().transform((v) => v || null);
const leadSchema = z.object({
  submissionKey: z.string().min(1).max(100),
  customerName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  whatsappNumber: z.string().transform((v, ctx) => normalizeIdPhone(v) ?? (ctx.addIssue({ code: "custom", message: "Nomor WhatsApp Indonesia tidak valid" }), z.NEVER)),
  email: z.preprocess((v) => (v === "" || v == null ? null : v), z.email("Email tidak valid").max(200).nullable()),
  inquiryType: z.enum(["product", "consultation", "service", "general"]),
  productId: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().positive().nullable()),
  message: text(2000), serviceArea: text(200), address: text(500), adminNotes: text(3000),
  status, source: z.string().max(30).optional(),
});

/** Tambah (id null) atau ubah lead dari admin. Tidak dihitung sebagai inquiry situs di analitik. */
export async function saveLead(id: number | null, _: LeadState, fd: FormData): Promise<LeadState> {
  await requireAdmin();
  const p = leadSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Periksa isian.", fieldErrors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { submissionKey, source, ...v } = p.data;
  if (v.inquiryType !== "service") { v.serviceArea = null; v.address = null; }
  if (v.productId) {
    const [pr] = await db.select({ id: products.id }).from(products).where(eq(products.id, v.productId));
    if (!pr) return { fieldErrors: { productId: "Produk tidak ditemukan" } };
  }
  const leadId = await db.transaction(async (tx) => {
    const [c] = await tx.insert(customers).values({ name: v.customerName, whatsappNumber: v.whatsappNumber, email: v.email })
      .onConflictDoUpdate({ target: customers.whatsappNumber, set: { name: v.customerName, ...(v.email ? { email: v.email } : {}) } }).returning({ id: customers.id });
    if (id) {
      await tx.update(inquiries).set({ ...v, customerId: c.id }).where(eq(inquiries.id, id));
      return id;
    }
    const src = source && source in SOURCES ? source : "other";
    // privacyConsent false: persetujuan formulir situs memang tidak diberikan untuk lead yang dicatat manual.
    const [row] = await tx.insert(inquiries).values({ ...v, submissionKey, customerId: c.id, privacyConsent: false, sourcePath: `manual:${src}` })
      .onConflictDoNothing({ target: inquiries.submissionKey }).returning({ id: inquiries.id });
    if (row) return row.id;
    const [old] = await tx.select({ id: inquiries.id }).from(inquiries).where(eq(inquiries.submissionKey, submissionKey));
    return old.id;
  });
  revalidatePath("/admin", "layout");
  redirect(`/admin/leads/${leadId}`);
}

export async function deleteLead(id: number) {
  await requireAdmin();
  await db.delete(inquiries).where(eq(inquiries.id, id));
  revalidatePath("/admin", "layout");
  redirect("/admin/leads");
}
