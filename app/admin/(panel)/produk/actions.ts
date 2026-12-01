"use server";

import { asc, count, eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { slugify } from "@/lib/admin/slug";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { productImages, products, saleItems, stockMovements } from "@/lib/db/schema";
import { moveStock } from "@/lib/stock";
import { deleteImageFile, saveImage } from "@/lib/storage";

const money = z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int("Harus bilangan bulat").min(0, "Tidak boleh negatif").max(2_000_000_000).nullable());
const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(150),
  slug: z.string().trim().max(150).optional(),
  sku: z.string().trim().max(60).optional(),
  categoryId: z.coerce.number().int().positive("Pilih kategori"),
  shortDescription: z.string().trim().max(300).optional(),
  description: z.string().trim().max(5000).optional(),
  careNotes: z.string().max(2000).optional(),
  sellingPrice: money,
  costPrice: money,
  stockQuantity: money.optional(),
  availability: z.enum(["available", "out_of_stock", "preorder"]),
  status: z.enum(["draft", "published", "archived"]),
  newAlt: z.string().trim().max(200).optional(),
});

export type FormState = { error?: string; fieldErrors?: Record<string, string> };

export async function saveProduct(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Periksa isian.", fieldErrors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const d = p.data;
  const slug = slugify(d.slug || d.name);
  if (!slug) return { fieldErrors: { slug: "Slug tidak valid" } };

  const [slugDupe] = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug));
  if (slugDupe && slugDupe.id !== id) return { fieldErrors: { slug: "Slug sudah dipakai" } };
  const sku = d.sku || null;
  if (sku) {
    const [skuDupe] = await db.select({ id: products.id }).from(products).where(eq(products.sku, sku));
    if (skuDupe && skuDupe.id !== id) return { fieldErrors: { sku: "SKU sudah dipakai" } };
  }

  const files = fd.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  const saved: string[] = [];
  for (const f of files) {
    const r = await saveImage(f, "products");
    if ("error" in r) { await Promise.all(saved.map(deleteImageFile)); return { fieldErrors: { images: r.error } }; }
    saved.push(r.url);
  }

  const values = {
    name: d.name, slug, sku, categoryId: d.categoryId,
    shortDescription: d.shortDescription || null, description: d.description || null,
    careNotes: (d.careNotes ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
    sellingPrice: d.sellingPrice, costPrice: d.costPrice,
    availability: d.availability, status: d.status, isSeed: false,
  };

  const productId = await db.transaction(async (tx) => {
    let pid = id;
    if (pid) {
      await tx.update(products).set(values).where(eq(products.id, pid));
      for (const [k, v] of fd.entries()) {
        const m = /^alt_(\d+)$/.exec(k);
        if (m && typeof v === "string" && v.trim()) await tx.update(productImages).set({ altText: v.trim().slice(0, 200) }).where(eq(productImages.id, Number(m[1])));
      }
    } else {
      [{ id: pid }] = await tx.insert(products).values(values).returning({ id: products.id });
      // Stok awal hanya saat produk baru; setelah itu lewat menu Stok supaya ada jejaknya.
      if (d.stockQuantity != null) await moveStock(tx, { productId: pid, type: "opening", setTo: d.stockQuantity, unitCost: d.costPrice, adminId: admin.id });
    }
    // Foto baru menyusul di belakang supaya foto utama tidak berubah sendiri.
    const [{ n }] = await tx.select({ n: count() }).from(productImages).where(eq(productImages.productId, pid!));
    if (saved.length) await tx.insert(productImages).values(saved.map((url, i) => ({ productId: pid!, imageUrl: url, altText: d.newAlt || d.name, sortOrder: n + i })));
    return pid!;
  });

  updateTag("catalog");
  redirect(id ? "/admin/produk" : `/admin/produk/${productId}`);
}

export async function deleteProductImage(productId: number, imageId: number) {
  await requireAdmin();
  const [img] = await db.delete(productImages).where(eq(productImages.id, imageId)).returning();
  if (img) await deleteImageFile(img.imageUrl);
  updateTag("catalog");
  redirect(`/admin/produk/${productId}`);
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  // Riwayat stok/penjualan harus tetap utuh: produk yang punya riwayat diarsipkan, bukan dihapus.
  const [[mv], [si]] = await Promise.all([
    db.select({ id: stockMovements.id }).from(stockMovements).where(eq(stockMovements.productId, id)).limit(1),
    db.select({ id: saleItems.id }).from(saleItems).where(eq(saleItems.productId, id)).limit(1),
  ]);
  if (mv || si) {
    await db.update(products).set({ status: "archived" }).where(eq(products.id, id));
    updateTag("catalog");
    redirect("/admin/produk");
  }
  const imgs = await db.select().from(productImages).where(eq(productImages.productId, id));
  await db.delete(products).where(eq(products.id, id));
  await Promise.all(imgs.map((i) => deleteImageFile(i.imageUrl)));
  updateTag("catalog");
  redirect("/admin/produk");
}

/** Pindahkan satu foto ke urutan pertama: itulah foto yang tampil di katalog. */
export async function setPrimaryImage(productId: number, imageId: number) {
  await requireAdmin();
  const imgs = await db.select({ id: productImages.id }).from(productImages).where(eq(productImages.productId, productId)).orderBy(asc(productImages.sortOrder), asc(productImages.id));
  const order = [imageId, ...imgs.map((i) => i.id).filter((i) => i !== imageId)];
  if (!imgs.some((i) => i.id === imageId)) return;
  await db.transaction(async (tx) => { for (const [n, i] of order.entries()) await tx.update(productImages).set({ sortOrder: n }).where(eq(productImages.id, i)); });
  updateTag("catalog");
  redirect(`/admin/produk/${productId}`);
}
