import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Thumb } from "@/components/admin/Thumb";
import { Icon } from "@/components/ui/Icon";
import { productThumbs } from "@/lib/queries/thumbs";
import { deleteProduct } from "./actions";
import { Pagination } from "@/components/admin/Pagination";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { formatIDR } from "@/lib/format";

export const metadata = { title: "Produk | Admin" };
const PAGE_SIZE = 20;
const STATUSES = ["draft", "published", "archived"] as const;

export default async function ProdukAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = STATUSES.find((s) => s === sp.status);
  const cat = Number(sp.kategori) || undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const esc = q.replace(/[%_\\]/g, "\\$&");
  const where = and(
    q ? or(ilike(products.name, `%${esc}%`), ilike(products.sku, `%${esc}%`)) : undefined,
    status ? eq(products.status, status) : undefined,
    cat ? eq(products.categoryId, cat) : undefined,
  );
  const order = sp.urut === "nama" ? asc(products.name) : sp.urut === "harga" ? desc(products.sellingPrice) : desc(products.updatedAt);

  const [rows, [{ total }], cats] = await Promise.all([
    db.select({ id: products.id, name: products.name, sku: products.sku, price: products.sellingPrice, status: products.status, slug: products.slug, stock: products.stockQuantity, category: categories.name })
      .from(products).leftJoin(categories, eq(products.categoryId, categories.id)).where(where).orderBy(order).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(products).where(where),
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
  ]);
  const thumbs = await productThumbs(rows.map((r) => r.id));
  const ib = "grid size-11 place-items-center rounded-full text-deep-forest ring-1 ring-inset ring-deep-forest/20 hover:bg-soft-sage";
  const href = (p: number) => { const u = new URLSearchParams(); for (const [k, v] of Object.entries({ ...sp, page: String(p) })) if (v) u.set(k, v); return `/admin/produk?${u}`; };
  const ctl = "min-h-11 rounded-full bg-white px-4 py-2 ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage text-sm";

  return (
    <>
      <div className="flex items-center justify-between"><h1 className="text-4xl">Produk</h1><Button icon="plus" href="/admin/produk/baru">Tambah produk</Button></div>
      <form role="search" className="mt-6 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="q">Cari</label><input id="q" name="q" defaultValue={q} placeholder="Nama atau SKU" className={ctl} />
        <label className="sr-only" htmlFor="kategori">Kategori</label>
        <select id="kategori" name="kategori" defaultValue={cat ?? ""} className={ctl}><option value="">Semua kategori</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={status ?? ""} className={ctl}><option value="">Semua status</option><option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option></select>
        <label className="sr-only" htmlFor="urut">Urutkan</label>
        <select id="urut" name="urut" defaultValue={sp.urut ?? ""} className={ctl}><option value="">Terbaru diubah</option><option value="nama">Nama</option><option value="harga">Harga tertinggi</option></select>
        <Button icon="filter" type="submit" variant="secondary">Terapkan</Button>
      </form>
      <div className="mt-6">
        {rows.length === 0 ? <EmptyState title="Tidak ada produk" description={q || status || cat ? "Coba ubah filter." : "Tambahkan produk pertama."} /> : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((r) => (
              <li key={r.id} className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-white/80 ring-1 ring-deep-forest/[0.07] transition-shadow hover:shadow-[0_24px_50px_-30px_rgb(14_42_32/.5)]">
                <Link href={`/admin/produk/${r.id}`} className="relative block overflow-hidden">
                  <Thumb src={thumbs.get(r.id)} seed={r.id} className="aspect-[4/3] w-full transition-transform duration-700 ease-(--ease-leaf) group-hover:scale-[1.04]" sizes="(min-width: 1280px) 340px, (min-width: 640px) 45vw, 92vw" />
                  <span className="absolute left-3 top-3 rounded-full bg-ivory"><StatusBadge status={r.status} /></span>
                  {!thumbs.has(r.id) && <span className="absolute bottom-3 left-3 rounded-full bg-ivory/90 px-3 py-1 text-xs text-muted">Belum ada foto</span>}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-2xl"><Link href={`/admin/produk/${r.id}`} className="hover:underline">{r.name}</Link></h2>
                  <p className="mt-1 text-sm text-muted">{[r.category, r.sku].filter(Boolean).join(", ")}</p>
                  <p className="mt-3 flex items-baseline justify-between gap-3"><span className="font-display text-xl font-semibold text-deep-forest">{r.price == null ? "Tanya harga" : formatIDR(r.price)}</span><span className={`text-sm ${r.stock === 0 ? "font-semibold text-error" : "text-muted"}`}>{r.stock == null ? "Stok belum dilacak" : r.stock === 0 ? "Stok habis" : `Stok ${r.stock}`}</span></p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Link href={`/admin/produk/${r.id}`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-deep-forest px-4 text-sm font-semibold text-ivory hover:bg-forest"><Icon name="edit" />Ubah</Link>
                    <Link href={`/admin/stok/${r.id}`} aria-label={`Stok ${r.name}`} title="Kelola stok" className={ib}><Icon name="box" /></Link>
                    {r.status === "published" && <Link href={`/katalog/${r.slug}`} target="_blank" aria-label={`Lihat ${r.name} di situs`} title="Lihat di situs" className={ib}><Icon name="eye" /></Link>}
                    <form action={deleteProduct.bind(null, r.id)}><DeleteButton compact label="Hapus produk" title={`Hapus "${r.name}"?`} description="Produk dan fotonya dihapus permanen. Bila punya riwayat stok atau penjualan, produk diarsipkan." /></form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / PAGE_SIZE))} href={href} />
    </>
  );
}
