import { productThumbs } from "@/lib/queries/thumbs";
import { Thumb } from "@/components/admin/Thumb";
import { Icon } from "@/components/ui/Icon";
import { and, asc, eq, ilike, ne, or, sql } from "drizzle-orm";
import Link from "next/link";
import { Pagination } from "@/components/admin/Pagination";
import { Stat } from "@/components/admin/Stat";
import { SubNav } from "@/components/admin/SubNav";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories, products, suppliers } from "@/lib/db/schema";
import { formatIDR } from "@/lib/format";
import { stokNav } from "./nav";

export const metadata = { title: "Stok | Admin" };
const PAGE_SIZE = 25;
const low = sql`${products.stockQuantity} > 0 and ${products.stockQuantity} <= ${products.minStock}`;
const KONDISI = { habis: ["Habis", sql`${products.stockQuantity} = 0`], menipis: ["Menipis", low], aman: ["Aman", sql`${products.stockQuantity} > ${products.minStock} and ${products.stockQuantity} > 0`], kosong: ["Belum dilacak", sql`${products.stockQuantity} is null`] } as const;

export default async function Stok({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const esc = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  const kondisi = (Object.keys(KONDISI) as (keyof typeof KONDISI)[]).find((k) => k === sp.kondisi);
  const cat = Number(sp.kategori) || undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const active = ne(products.status, "archived");
  const where = and(active, q ? or(ilike(products.name, esc), ilike(products.sku, esc), ilike(products.stockLocation, esc)) : undefined, kondisi ? KONDISI[kondisi][1] : undefined, cat ? eq(products.categoryId, cat) : undefined);
  const n = (c: ReturnType<typeof sql>) => sql<number>`count(*) filter (where ${c})`.mapWith(Number);
  const [[sum], rows, [{ total }], cats] = await Promise.all([
    db.select({ units: sql<number>`coalesce(sum(${products.stockQuantity}),0)`.mapWith(Number), cost: sql<number>`coalesce(sum(${products.stockQuantity}::bigint*${products.costPrice}),0)`.mapWith(Number), noCost: n(sql`${products.stockQuantity} > 0 and ${products.costPrice} is null`), habis: n(KONDISI.habis[1]), menipis: n(low), kosong: n(KONDISI.kosong[1]) }).from(products).where(active),
    db.select({ p: products, category: categories.name, supplier: suppliers.name }).from(products).leftJoin(categories, eq(categories.id, products.categoryId)).leftJoin(suppliers, eq(suppliers.id, products.supplierId))
      .where(where).orderBy(sql`${products.stockQuantity} - ${products.minStock} asc nulls last`, asc(products.name)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(products).where(where),
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
  ]);
  const thumbs = await productThumbs(rows.map((r) => r.p.id));
  const href = (p: number) => `/admin/stok?${new URLSearchParams(Object.entries({ ...sp, page: String(p) }).filter((e): e is [string, string] => !!e[1]))}`;
  const ctl = "min-h-11 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1>Stok tanaman</h1><div className="flex flex-wrap gap-2"><a href="/admin/export-stok" className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-deep-forest/25 hover:bg-soft-sage"><Icon name="download" />Ekspor CSV</a><Button icon="plus" href="/admin/penjualan/baru">Catat penjualan</Button></div></div>
      <SubNav label="Stok" items={stokNav} />
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <li><Stat dark label="Total unit" value={sum.units} note={sum.kosong ? `${sum.kosong} produk belum dilacak` : "Semua produk dilacak"} /></li>
        <li><Stat label="Nilai modal stok" value={formatIDR(sum.cost)} note={sum.noCost ? `${sum.noCost} produk tanpa harga modal` : "Semua punya harga modal"} /></li>
        <li><Stat label="Menipis" value={sum.menipis} note="Di batas minimum" /></li>
        <li><Stat label="Habis" value={sum.habis} tone={sum.habis ? "error" : undefined} note="Stok 0" /></li>
      </ul>
      <form role="search" className="mt-6 flex flex-wrap gap-2">
        <input name="q" aria-label="Cari stok" defaultValue={q} placeholder="Nama, SKU, lokasi" className={ctl} />
        <select name="kondisi" aria-label="Kondisi stok" defaultValue={kondisi ?? ""} className={ctl}><option value="">Semua kondisi</option>{Object.entries(KONDISI).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
        <select name="kategori" aria-label="Kategori" defaultValue={cat ?? ""} className={ctl}><option value="">Semua kategori</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <Button icon="filter" type="submit" variant="secondary">Terapkan</Button>
      </form>
      <div className="mt-5">
        {rows.length === 0 ? <EmptyState title="Tidak ada produk" description="Ubah filter atau tambahkan produk." /> : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead><tr><th className="p-3">Produk</th><th className="p-3 text-right">Stok</th><th className="p-3 text-right">Minimum</th><th className="p-3">Kondisi</th><th className="p-3">Lokasi</th><th className="p-3">Supplier</th><th className="p-3" aria-label="Aksi" /></tr></thead>
              <tbody>{rows.map(({ p, category, supplier }) => {
                const s = p.stockQuantity;
                return (
                  <tr key={p.id} className="border-t border-line">
                    <td className="p-3"><div className="flex items-center gap-3"><Thumb src={thumbs.get(p.id)} seed={p.id} /><div><Link href={`/admin/stok/${p.id}`} className="font-semibold text-deep-forest hover:underline">{p.name}</Link><p className="text-xs text-muted">{[p.sku, category].filter(Boolean).join(", ")}</p></div></div></td>
                    <td className="p-3 text-right font-display text-xl font-semibold tabular-nums">{s ?? "–"}</td><td className="p-3 text-right tabular-nums text-muted">{p.minStock}</td>
                    <td className="p-3">{s == null ? <Badge tone="muted">Belum dilacak</Badge> : s === 0 ? <Badge tone="error">Habis</Badge> : s <= p.minStock ? <Badge tone="warning">Menipis</Badge> : <Badge tone="success">Aman</Badge>}</td>
                    <td className="p-3 text-muted">{p.stockLocation ?? "–"}</td><td className="p-3 text-muted">{supplier ?? "–"}</td>
                    <td className="p-3 text-right"><Link href={`/admin/stok/${p.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-soft-sage px-4 font-semibold text-deep-forest"><Icon name="box" />Kelola</Link></td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / PAGE_SIZE))} href={href} />
    </>
  );
}
