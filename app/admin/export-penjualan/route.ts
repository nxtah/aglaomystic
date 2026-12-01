import { and, asc, eq, gte, lte } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { csvRow } from "@/lib/csv";
import { db } from "@/lib/db";
import { saleItems, sales } from "@/lib/db/schema";
import { parseRange } from "@/lib/finance";
import { CHANNEL_LABEL } from "@/lib/stock";

export async function GET(req: Request) {
  await requireAdmin();
  const sp = new URL(req.url).searchParams;
  const { start, end } = parseRange(sp.get("dari") ?? undefined, sp.get("sampai") ?? undefined, new Date());
  const rows = await db.select({ s: sales, i: saleItems }).from(saleItems).innerJoin(sales, eq(sales.id, saleItems.saleId)).where(and(gte(sales.soldOn, start), lte(sales.soldOn, end))).orderBy(asc(sales.soldOn), asc(sales.id));
  const lines = [csvRow(["No", "Tanggal", "Status", "Kanal", "Pembeli", "WhatsApp", "Produk", "Jumlah", "Harga", "Modal", "Subtotal baris", "Diskon transaksi", "Total transaksi"]),
    ...rows.map(({ s, i }) => csvRow([s.id, s.soldOn, s.voidedAt ? "Dibatalkan" : "Selesai", CHANNEL_LABEL[s.channel], s.customerName, s.whatsappNumber, i.productName, i.quantity, i.unitPrice, i.unitCost, i.quantity * i.unitPrice, s.discount, s.total]))];
  return new Response("﻿" + lines.join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="penjualan-${start}-${end}.csv"`, "Cache-Control": "no-store" } });
}
