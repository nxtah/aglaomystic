import { asc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { csvRow } from "@/lib/csv";
import { db } from "@/lib/db";
import { categories, products, suppliers } from "@/lib/db/schema";

export async function GET() {
  await requireAdmin();
  const rows = await db.select({ p: products, c: categories.name, s: suppliers.name }).from(products).leftJoin(categories, eq(categories.id, products.categoryId)).leftJoin(suppliers, eq(suppliers.id, products.supplierId)).orderBy(asc(products.name));
  const lines = [csvRow(["Produk", "SKU", "Kategori", "Stok", "Minimum", "Lama kiriman (hari)", "Lokasi", "Supplier", "Modal", "Harga jual", "Nilai stok"]),
    ...rows.map(({ p, c, s }) => csvRow([p.name, p.sku, c, p.stockQuantity, p.minStock, p.leadTimeDays, p.stockLocation, s, p.costPrice, p.sellingPrice, p.costPrice == null || p.stockQuantity == null ? null : p.costPrice * p.stockQuantity]))];
  return new Response("﻿" + lines.join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="stok.csv"', "Cache-Control": "no-store" } });
}
