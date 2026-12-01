import { productThumbs } from "@/lib/queries/thumbs";
import { Thumb } from "@/components/admin/Thumb";
import { Icon } from "@/components/ui/Icon";
import { and, desc, eq, gte, ilike, inArray, isNull, lte, or, sql } from "drizzle-orm";
import Link from "next/link";
import { Pagination } from "@/components/admin/Pagination";
import { RangeForm } from "@/components/admin/RangeForm";
import { Stat } from "@/components/admin/Stat";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saleItems, sales } from "@/lib/db/schema";
import { parseRange } from "@/lib/finance";
import { formatIDR } from "@/lib/format";
import { CHANNEL_LABEL } from "@/lib/stock";

export const metadata = { title: "Penjualan | Admin" };
const SIZE = 25;

export default async function Penjualan({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { start, end } = parseRange(sp.dari, sp.sampai, new Date());
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.trim() ?? "";
  const esc = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  const where = and(gte(sales.soldOn, start), lte(sales.soldOn, end), q ? or(ilike(sales.customerName, esc), ilike(sales.whatsappNumber, esc), /^#?\d{1,9}$/.test(q) ? eq(sales.id, Number(q.replace("#", ""))) : undefined) : undefined);
  const [rows, [sum], [{ total }]] = await Promise.all([
    db.select().from(sales).where(where).orderBy(desc(sales.soldOn), desc(sales.id)).limit(SIZE).offset((page - 1) * SIZE),
    db.select({ n: sql<number>`count(*)`.mapWith(Number), rev: sql<number>`coalesce(sum(${sales.total}),0)`.mapWith(Number) }).from(sales).where(and(where, isNull(sales.voidedAt))),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(sales).where(where),
  ]);
  const items = rows.length ? await db.select().from(saleItems).where(inArray(saleItems.saleId, rows.map((r) => r.id))) : [];
  const thumbs = await productThumbs(items.map((i) => i.productId));
  const keep = { dari: start, sampai: end, ...(q ? { q } : {}) };
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1>Penjualan</h1><div className="flex flex-wrap gap-2"><a href={`/admin/export-penjualan?${new URLSearchParams({ dari: start, sampai: end })}`} className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-deep-forest/25 hover:bg-soft-sage"><Icon name="download" />Ekspor CSV</a><Button icon="plus" href="/admin/penjualan/baru">Catat penjualan</Button></div></div>
      <RangeForm action="/admin/penjualan" start={start} end={end} />
      <ul className="mt-6 grid gap-3 sm:grid-cols-3"><li><Stat dark label="Omzet" value={formatIDR(sum.rev)} note={`${start} s.d. ${end}`} /></li><li><Stat label="Transaksi" value={sum.n} note="Tidak termasuk yang dibatalkan" /></li><li><Stat label="Rata-rata transaksi" value={sum.n ? formatIDR(Math.round(sum.rev / sum.n)) : "–"} /></li></ul>
      <form role="search" className="mt-6 flex gap-2"><input type="hidden" name="dari" value={start} /><input type="hidden" name="sampai" value={end} /><input name="q" defaultValue={q} aria-label="Cari penjualan" placeholder="Nama, WA, atau nomor" className="min-h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-sm ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage sm:max-w-xs" /><Button icon="search" type="submit" variant="secondary">Cari</Button></form>
      <div className="mt-5">{rows.length === 0 ? <EmptyState title="Belum ada penjualan" description="Catat transaksi pertama atau perluas rentang tanggal." /> : (
        <ul className="divide-y divide-deep-forest/10 rounded-[1.75rem] bg-white/80 px-5 ring-1 ring-deep-forest/[0.07]">
          {rows.map((s) => (
            <li key={s.id}><Link href={`/admin/penjualan/${s.id}`} className="group flex flex-wrap items-center gap-x-5 gap-y-1 py-4">
              {(() => { const it = items.find((i) => i.saleId === s.id); return it && <Thumb src={thumbs.get(it.productId)} seed={it.productId} />; })()}
              <span className="w-28 text-sm text-muted">{s.soldOn}</span>
              <span className="min-w-40 flex-1"><span className="block font-semibold text-deep-forest group-hover:underline">#{s.id} {s.customerName ?? "Pembeli umum"}</span><span className="block text-xs text-muted">{items.filter((i) => i.saleId === s.id).map((i) => `${i.quantity}× ${i.productName}`).join(", ")}</span></span>
              <Badge tone={s.voidedAt ? "error" : "neutral"}>{s.voidedAt ? "Dibatalkan" : CHANNEL_LABEL[s.channel]}</Badge>
              <span className={`w-32 text-right font-semibold tabular-nums ${s.voidedAt ? "text-muted line-through" : ""}`}>{formatIDR(s.total)}</span>
            </Link></li>
          ))}
        </ul>)}
      </div>
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / SIZE))} href={(p) => `/admin/penjualan?${new URLSearchParams({ ...keep, page: String(p) })}`} />
    </>
  );
}
