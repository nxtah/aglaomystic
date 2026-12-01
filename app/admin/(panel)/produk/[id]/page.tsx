import Link from "next/link";
import { Thumb } from "@/components/admin/Thumb";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories, productImages, products } from "@/lib/db/schema";
import { formatIDR } from "@/lib/format";
import { pricing } from "@/lib/pricing";
import { deleteProduct, deleteProductImage, setPrimaryImage } from "../actions";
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
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/admin/produk" className="underline">Produk</Link> / Ubah</nav>
      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-3"><h1>{p.name}</h1><div className="flex flex-wrap gap-2"><Button icon="box" variant="secondary" href={`/admin/stok/${p.id}`}>Stok</Button><Button icon="spark" variant="secondary" href={`/admin/caption?produk=${p.id}`}>Caption</Button>{p.status === "published" && <Button icon="eye" variant="secondary" href={`/katalog/${p.slug}`}>Lihat di situs</Button>}</div></div>
      <dl className="mb-5 grid gap-4 rounded-[1.75rem] bg-deep-forest p-5 text-sm text-ivory sm:grid-cols-3">
        <div><dt className="text-ivory/70">Laba kotor per unit</dt><dd className="mt-1 font-display text-xl font-semibold">{calc.grossProfit == null ? "–" : formatIDR(calc.grossProfit)}</dd></div>
        <div><dt className="text-ivory/70">Markup (terhadap modal)</dt><dd className="mt-1 font-display text-xl font-semibold">{pct(calc.markupPct)}</dd></div>
        <div><dt className="text-ivory/70">Margin (terhadap harga jual)</dt><dd className="mt-1 font-display text-xl font-semibold">{pct(calc.marginPct)}</dd></div>
      </dl>
      <section className="mb-5 rounded-[1.75rem] bg-white/80 p-5 ring-1 ring-deep-forest/[0.07] sm:p-6">
        <h2 className="text-2xl">Foto produk</h2>
        {images.length === 0 ? (
          <div className="mt-4 flex items-center gap-4"><Thumb seed={p.id} className="h-32 w-28 rounded-3xl" /><p className="max-w-[40ch] text-sm text-muted">Belum ada foto. Katalog memakai ilustrasi daun ini sampai kamu menambahkan foto.</p></div>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {images.map((img, n) => (
              <li key={img.id}>
                <div className="relative"><Thumb src={img.imageUrl} seed={img.id} className="aspect-[4/5] w-full rounded-3xl" sizes="(min-width: 1024px) 200px, 45vw" />{n === 0 && <span className="absolute left-2 top-2 rounded-full bg-deep-forest px-3 py-1 text-xs text-ivory">Utama</span>}</div>
                <div className="mt-2 flex gap-2">
                  {n > 0 && <form action={setPrimaryImage.bind(null, p.id, img.id)}><button aria-label="Jadikan foto utama" title="Jadikan foto utama" className="grid size-11 place-items-center rounded-full text-deep-forest ring-1 ring-inset ring-deep-forest/20 hover:bg-soft-sage"><Icon name="star" /></button></form>}
                  <form action={deleteProductImage.bind(null, p.id, img.id)}><DeleteButton compact label="Hapus foto" title="Hapus foto ini?" description="Foto dihapus permanen." /></form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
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
      <section className="mt-8">
        <form action={deleteProduct.bind(null, p.id)}>
          <DeleteButton label="Hapus produk" title={`Hapus "${p.name}"?`} description="Produk dan fotonya dihapus permanen. Bila punya riwayat stok atau penjualan, produk diarsipkan. Untuk menyembunyikan saja, ubah status menjadi Diarsipkan." />
        </form>
      </section>
    </>
  );
}
