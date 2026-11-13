import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { ProductForm } from "../ProductForm";

export const metadata = { title: "Produk baru | Admin" };

export default async function BaruProduk() {
  await requireAdmin();
  const cats = await db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name));
  return (
    <>
      <h1 className="mb-6 text-4xl">Produk baru</h1>
      <ProductForm id={null} categories={cats} images={[]} initial={{ name: "", slug: "", sku: "", categoryId: "", shortDescription: "", description: "", careNotes: "", sellingPrice: "", costPrice: "", stockQuantity: "", availability: "available", status: "draft" }} />
    </>
  );
}
