import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories, productImages, products } from "@/lib/db/schema";
import { formatIDR } from "@/lib/format";
import { pricing } from "@/lib/pricing";
import { deleteProduct, deleteProductImage } from "../actions";
import { ProductForm } from "../ProductForm";

export default async function EditProduk({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [p] = await db.select().from(products).where(eq(products.id, id));
  if (!p) notFound();
  const [cats, images] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
    db.select().from(productImages).where(eq(productImages.productId, id)).orderBy(asc(productImages.sortOrder), asc(productImages.id)),
  ]);
  const calc = pricing(p.sellingPrice, p.costPrice);
  const pct = (n: number | null) => (n == null ? "–" : `${n.toFixed(1)}%`);
  return (
    <>
      <h1 className="mb-6 text-4xl">Ubah produk</h1>
      <dl className="mb-8 grid max-w-3xl gap-4 rounded-xl border border-line bg-white p-4 text-sm sm:grid-cols-3">
        <div><dt className="text-muted">Laba kotor per unit</dt><dd className="font-medium">{calc.grossProfit == null ? "–" : formatIDR(calc.grossProfit)}</dd></div>
        <div><dt className="text-muted">Markup (terhadap modal)</dt><dd className="font-medium">{pct(calc.markupPct)}</dd></div>
        <div><dt className="text-muted">Margin (terhadap harga jual)</dt><dd className="font-medium">{pct(calc.marginPct)}</dd></div>
      </dl>
      <ProductForm
        id={p.id}
        categories={cats}
        images={images}
        initial={{
          name: p.name, slug: p.slug, sku: p.sku ?? "", categoryId: p.categoryId ?? "", shortDescription: p.shortDescription ?? "",
          description: p.description ?? "", careNotes: p.careNotes.join("\n"), sellingPrice: p.sellingPrice ?? "", costPrice: p.costPrice ?? "",
          stockQuantity: p.stockQuantity ?? "", availability: p.availability, status: p.status,
        }}
      />
      {images.length > 0 && (
        <section className="mt-10 max-w-3xl">
          <h2 className="text-2xl">Hapus foto</h2>
          <ul className="mt-3 space-y-2">
            {images.map((img) => (
              <li key={img.id} className="flex items-center justify-between min-h-11 rounded-full bg-white px-4 py-2 ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage text-sm">
                <span className="truncate">{img.altText}</span>
                <form action={deleteProductImage.bind(null, p.id, img.id)}><DeleteButton title="Hapus foto ini?" description="Foto dihapus permanen." /></form>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="mt-10 max-w-3xl border-t border-line pt-6">
        <form action={deleteProduct.bind(null, p.id)}>
          <DeleteButton label="Hapus produk" title={`Hapus "${p.name}"?`} description="Produk dan fotonya dihapus permanen. Bila punya riwayat stok atau penjualan, produk diarsipkan. Untuk menyembunyikan saja, ubah status menjadi Diarsipkan." />
        </form>
      </section>
    </>
  );
}
