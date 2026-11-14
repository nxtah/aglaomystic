import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import Link from "next/link";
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
    db.select({ id: products.id, name: products.name, sku: products.sku, price: products.sellingPrice, status: products.status, category: categories.name })
      .from(products).leftJoin(categories, eq(products.categoryId, categories.id)).where(where).orderBy(order).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(products).where(where),
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
  ]);
  const href = (p: number) => { const u = new URLSearchParams(); for (const [k, v] of Object.entries({ ...sp, page: String(p) })) if (v) u.set(k, v); return `/admin/produk?${u}`; };
  const ctl = "min-h-11 rounded-full bg-white px-4 py-2 ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage text-sm";

  return (
    <>
      <div className="flex items-center justify-between"><h1 className="text-4xl">Produk</h1><Button href="/admin/produk/baru">Tambah produk</Button></div>
      <form role="search" className="mt-6 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="q">Cari</label><input id="q" name="q" defaultValue={q} placeholder="Nama atau SKU" className={ctl} />
        <label className="sr-only" htmlFor="kategori">Kategori</label>
        <select id="kategori" name="kategori" defaultValue={cat ?? ""} className={ctl}><option value="">Semua kategori</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={status ?? ""} className={ctl}><option value="">Semua status</option><option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option></select>
        <label className="sr-only" htmlFor="urut">Urutkan</label>
        <select id="urut" name="urut" defaultValue={sp.urut ?? ""} className={ctl}><option value="">Terbaru diubah</option><option value="nama">Nama</option><option value="harga">Harga tertinggi</option></select>
        <Button type="submit" variant="secondary">Terapkan</Button>
      </form>
      <div className="mt-6">
        {rows.length === 0 ? <EmptyState title="Tidak ada produk" description={q || status || cat ? "Coba ubah filter." : "Tambahkan produk pertama."} /> : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted"><tr><th className="p-3">Nama</th><th className="p-3">SKU</th><th className="p-3">Kategori</th><th className="p-3">Harga</th><th className="p-3">Status</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="p-3 font-medium"><Link href={`/admin/produk/${r.id}`} className="underline">{r.name}</Link></td>
                    <td className="p-3 text-muted">{r.sku ?? "–"}</td><td className="p-3">{r.category ?? "–"}</td>
                    <td className="p-3">{r.price == null ? "–" : formatIDR(r.price)}</td><td className="p-3"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / PAGE_SIZE))} href={href} />
    </>
  );
}
