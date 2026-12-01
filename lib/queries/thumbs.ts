import "server-only";
import { asc, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { productImages } from "@/lib/db/schema";

/** Foto utama per produk. Map kosong bila produk belum punya foto. */
export async function productThumbs(ids: number[]) {
  const map = new Map<number, string>();
  if (!ids.length) return map;
  const rows = await db.select({ id: productImages.productId, url: productImages.imageUrl }).from(productImages).where(inArray(productImages.productId, ids)).orderBy(asc(productImages.sortOrder), asc(productImages.id));
  for (const r of rows) if (!map.has(r.id)) map.set(r.id, r.url);
  return map;
}
