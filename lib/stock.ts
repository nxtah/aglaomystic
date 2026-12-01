import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { products, stockMovements, type stockMoveType } from "@/lib/db/schema";

export type MoveType = (typeof stockMoveType.enumValues)[number];
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export class StockError extends Error {}

/** Kunci baris produk berurutan id supaya transaksi bersamaan tidak saling mengunci (deadlock). */
export function lockProducts(tx: Tx, ids: number[]) {
  return tx.select().from(products).where(inArray(products.id, ids)).orderBy(products.id).for("update");
}

type Move = { productId: number; type: MoveType; unitCost?: number | null; note?: string | null; supplierId?: number | null; saleId?: number | null; adminId: number } & ({ delta: number } | { setTo: number });

/** Satu-satunya jalur perubahan stok: kunci, validasi, ubah jumlah + ketersediaan, catat mutasi. */
export async function moveStock(tx: Tx, m: Move) {
  const [p] = await lockProducts(tx, [m.productId]);
  if (!p) throw new StockError("Produk tidak ditemukan");
  const before = p.stockQuantity ?? 0;
  const after = "setTo" in m ? m.setTo : before + m.delta;
  if (after < 0) throw new StockError(`Stok ${p.name} tidak cukup (tersisa ${before})`);
  if (after > 1_000_000) throw new StockError("Jumlah stok terlalu besar");
  // Pre-order adalah pilihan admin, jadi tidak diubah otomatis.
  const availability = p.availability === "preorder" ? "preorder" : after === 0 ? "out_of_stock" : "available";
  const costUpdate = m.type === "purchase" && m.unitCost != null
    ? { costPrice: p.costPrice != null && before > 0 ? Math.round((p.costPrice * before + m.unitCost * (after - before)) / after) : m.unitCost }
    : {};
  await tx.update(products).set({ stockQuantity: after, availability, ...costUpdate }).where(eq(products.id, p.id));
  await tx.insert(stockMovements).values({
    productId: p.id, type: m.type, delta: after - before, stockAfter: after, unitCost: m.unitCost ?? null,
    note: m.note || null, supplierId: m.supplierId ?? null, saleId: m.saleId ?? null, adminId: m.adminId,
  });
}

export const MOVE_LABEL: Record<MoveType, string> = {
  opening: "Stok awal", purchase: "Pembelian", propagation: "Anakan / perbanyakan", return: "Retur pelanggan", sale: "Penjualan",
  sale_void: "Penjualan dibatalkan", dead: "Mati / rusak", adjustment: "Koreksi", opname: "Stok opname",
};
export const CHANNEL_LABEL = { whatsapp: "WhatsApp", instagram: "Instagram", tiktok: "TikTok", marketplace: "Marketplace", offline: "Offline", other: "Lainnya" } as const;
