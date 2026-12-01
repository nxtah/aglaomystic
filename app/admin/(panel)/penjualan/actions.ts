"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { incomeEntries, inquiries, saleChannel, saleItems, sales, stockMovements } from "@/lib/db/schema";
import { CHANNEL_LABEL, lockProducts, moveStock, StockError } from "@/lib/stock";

export type SaleState = { error?: string };
const schema = z.object({
  submissionKey: z.uuid(),
  customerName: z.string().trim().max(120).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  channel: z.enum(saleChannel.enumValues),
  inquiryId: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().positive().nullable()),
  soldOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid"),
  discount: z.preprocess((v) => (v === "" || v == null ? 0 : v), z.coerce.number().int().min(0, "Diskon tidak valid").max(2_000_000_000)),
  note: z.string().trim().max(500).optional(),
  items: z.string().transform((s, ctx) => { try { return JSON.parse(s) as unknown; } catch { ctx.addIssue({ code: "custom", message: "Daftar produk rusak" }); return z.NEVER; } })
    .pipe(z.array(z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(1, "Jumlah minimal 1").max(10_000), unitPrice: z.number().int().min(0, "Harga tidak valid").max(1_000_000_000) })).min(1, "Pilih minimal satu produk").max(50)),
});

export async function createSale(_: SaleState, fd: FormData): Promise<SaleState> {
  const admin = await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  if (isNaN(Date.parse(d.soldOn)) || d.soldOn > today) return { error: "Tanggal penjualan tidak boleh di masa depan." };
  const ids = d.items.map((i) => i.productId);
  if (new Set(ids).size !== ids.length) return { error: "Produk yang sama cukup satu baris." };
  const subtotal = d.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const total = subtotal - d.discount;
  if (total < 0) return { error: "Diskon melebihi subtotal." };
  if (subtotal > 2_000_000_000) return { error: "Total terlalu besar." };

  let saleId = 0;
  try {
    saleId = await db.transaction(async (tx) => {
      if (d.inquiryId) {
        const [i] = await tx.select({ id: inquiries.id }).from(inquiries).where(eq(inquiries.id, d.inquiryId));
        if (!i) throw new StockError("Lead tidak ditemukan");
      }
      const [sale] = await tx.insert(sales).values({ submissionKey: d.submissionKey, customerName: d.customerName || null, whatsappNumber: d.whatsappNumber || null, channel: d.channel, inquiryId: d.inquiryId, soldOn: d.soldOn, discount: d.discount, total, note: d.note || null, adminId: admin.id })
        .onConflictDoNothing({ target: sales.submissionKey }).returning({ id: sales.id });
      if (!sale) { // klik ganda: pakai penjualan yang sudah tersimpan
        const [old] = await tx.select({ id: sales.id }).from(sales).where(eq(sales.submissionKey, d.submissionKey));
        return old.id;
      }
      const prods = new Map((await lockProducts(tx, ids)).map((x) => [x.id, x]));
      for (const it of [...d.items].sort((a, b) => a.productId - b.productId)) {
        const prod = prods.get(it.productId);
        if (!prod) throw new StockError("Produk tidak ditemukan");
        await tx.insert(saleItems).values({ saleId: sale.id, productId: prod.id, productName: prod.name, quantity: it.quantity, unitPrice: it.unitPrice, unitCost: prod.costPrice });
        // Stok yang belum dilacak (null) dibiarkan: penjualan tetap tercatat tanpa mutasi.
        if (prod.stockQuantity != null) await moveStock(tx, { productId: prod.id, type: "sale", delta: -it.quantity, saleId: sale.id, adminId: admin.id });
      }
      if (total > 0) await tx.insert(incomeEntries).values({ description: `Penjualan #${sale.id}${d.customerName ? ` (${d.customerName})` : ""}`, source: CHANNEL_LABEL[d.channel], amount: total, incomeDate: d.soldOn, inquiryId: d.inquiryId, saleId: sale.id });
      if (d.inquiryId) await tx.update(inquiries).set({ status: "converted" }).where(eq(inquiries.id, d.inquiryId));
      return sale.id;
    });
  } catch (e) {
    if (e instanceof StockError) return { error: e.message };
    throw e;
  }
  updateTag("catalog");
  revalidatePath("/admin", "layout");
  redirect(`/admin/penjualan/${saleId}`);
}

/** Batal: stok dikembalikan, pemasukan terkait dihapus, catatan penjualan tetap ada sebagai jejak. */
export async function voidSale(id: number) {
  const admin = await requireAdmin();
  await db.transaction(async (tx) => {
    const [s] = await tx.update(sales).set({ voidedAt: new Date() }).where(and(eq(sales.id, id), isNull(sales.voidedAt))).returning();
    if (!s) return;
    const items = await tx.select().from(saleItems).where(eq(saleItems.saleId, id)).orderBy(saleItems.productId);
    const moved = new Set((await tx.select({ p: stockMovements.productId }).from(stockMovements).where(and(eq(stockMovements.saleId, id), eq(stockMovements.type, "sale")))).map((r) => r.p));
    for (const it of items) if (moved.has(it.productId)) await moveStock(tx, { productId: it.productId, type: "sale_void", delta: it.quantity, saleId: id, adminId: admin.id });
    await tx.delete(incomeEntries).where(eq(incomeEntries.saleId, id));
  });
  updateTag("catalog");
  revalidatePath("/admin", "layout");
}
