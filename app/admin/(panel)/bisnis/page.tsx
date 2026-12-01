import { productThumbs } from "@/lib/queries/thumbs";
import { Thumb } from "@/components/admin/Thumb";
import { and, gte, isNull, lte, min, ne, eq } from "drizzle-orm";
import Link from "next/link";
import { LineChart } from "@/components/admin/LineChart";
import { RangeForm } from "@/components/admin/RangeForm";
import { Stat } from "@/components/admin/Stat";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { abc, allocate, change, restock } from "@/lib/bi";
import { db } from "@/lib/db";
import { categories, products, saleItems, sales } from "@/lib/db/schema";
import { parseRange } from "@/lib/finance";
import { formatIDR } from "@/lib/format";
import { CHANNEL_LABEL } from "@/lib/stock";

export const metadata = { title: "Business Intelligence | Admin" };
const DAY = 86_400_000;
const shift = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const diff = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function Bars({ rows, fmt }: { rows: { label: string; value: number }[]; fmt: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="mt-4 space-y-3 text-sm">
      {rows.map((r) => (
        <li key={r.label}>
          <p className="flex justify-between gap-3"><span>{r.label}</span><span className="tabular-nums text-muted">{fmt(r.value)}</span></p>
          <div className="mt-1 h-2 rounded-full bg-soft-sage"><div className="h-2 rounded-full bg-forest" style={{ width: `${Math.max(0, (r.value / max) * 100)}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export default async function Bisnis({ searchParams }: { searchParams: Promise<{ dari?: string; sampai?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { start, end } = parseRange(sp.dari, sp.sampai, new Date());
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const days = diff(start, end) + 1;
  const prevStart = shift(start, -days), prevEnd = shift(start, -1);
  const d90 = shift(today, -89), d30 = shift(today, -29);
  const from = prevStart < d90 ? prevStart : d90;
  const upto = end > today ? end : today;

  const [lines, prods, firsts, buyers] = await Promise.all([
    db.select({ s: sales, i: saleItems, category: categories.name }).from(saleItems).innerJoin(sales, eq(sales.id, saleItems.saleId)).innerJoin(products, eq(products.id, saleItems.productId)).innerJoin(categories, eq(categories.id, products.categoryId))
      .where(and(isNull(sales.voidedAt), gte(sales.soldOn, from), lte(sales.soldOn, upto))),
    db.select().from(products).where(ne(products.status, "archived")),
    db.select({ id: saleItems.productId, first: min(sales.soldOn) }).from(saleItems).innerJoin(sales, eq(sales.id, saleItems.saleId)).where(isNull(sales.voidedAt)).groupBy(saleItems.productId),
    db.select({ wa: sales.whatsappNumber, on: sales.soldOn }).from(sales).where(and(isNull(sales.voidedAt), lte(sales.soldOn, end))),
  ]);

  const thumbs = await productThumbs(prods.map((p) => p.id));
  // Diskon transaksi dibagi proporsional ke tiap produk.
  const subtotal = new Map<number, number>();
  for (const { s, i } of lines) subtotal.set(s.id, (subtotal.get(s.id) ?? 0) + i.quantity * i.unitPrice);
  const rows = lines.map(({ s, i, category }) => ({ s, i, category, rev: allocate(i.quantity * i.unitPrice, subtotal.get(s.id)!, s.discount) }));
  const cut = (a: string, b: string) => rows.filter((r) => r.s.soldOn >= a && r.s.soldOn <= b);
  const kpi = (rs: typeof rows) => {
    const rev = Math.round(rs.reduce((n, r) => n + r.rev, 0));
    const trx = new Set(rs.map((r) => r.s.id)).size;
    const noCost = rs.filter((r) => r.i.unitCost == null);
    const profit = Math.round(rs.reduce((n, r) => n + (r.i.unitCost == null ? 0 : r.rev - r.i.unitCost * r.i.quantity), 0));
    return { rev, trx, units: rs.reduce((n, r) => n + r.i.quantity, 0), aov: trx ? Math.round(rev / trx) : 0, profit, noCost: noCost.length };
  };
  const cur = cut(start, end);
  const now = kpi(cur), prev = kpi(cut(prevStart, prevEnd));
  const vs = (a: number, b: number) => { const c = change(a, b); return c == null ? "Belum ada pembanding" : Math.abs(c) < 0.5 ? "Sama dengan periode lalu" : `${c >= 0 ? "Naik" : "Turun"} ${Math.abs(c).toFixed(0)}% dari periode lalu`; };

  const group = (key: (r: (typeof rows)[number]) => string) => {
    const m = new Map<string, number>();
    for (const r of cur) m.set(key(r), (m.get(key(r)) ?? 0) + r.rev);
    return [...m].map(([label, value]) => ({ label, value: Math.round(value) })).sort((a, b) => b.value - a.value);
  };
  const byProduct = new Map<number, { id: number; name: string; units: number; revenue: number }>();
  for (const r of cur) {
    const o = byProduct.get(r.i.productId) ?? { id: r.i.productId, name: r.i.productName, units: 0, revenue: 0 };
    o.units += r.i.quantity; o.revenue += r.rev;
    byProduct.set(r.i.productId, o);
  }
  const top = abc([...byProduct.values()]);
  const weekday = HARI.map((label, d) => ({ label, value: cur.filter((r) => new Date(`${r.s.soldOn}T00:00:00Z`).getUTCDay() === d).reduce((n, r) => n + r.i.quantity, 0) }));

  const dates = Array.from({ length: Math.min(days, 366) }, (_, n) => shift(start, n));
  const perDay = new Map<string, number>();
  for (const r of cur) perDay.set(r.s.soldOn, (perDay.get(r.s.soldOn) ?? 0) + r.rev);

  const norm = (w: string | null) => w?.replace(/\D/g, "").replace(/^0/, "62") || null;
  const seen = new Map<string, number>();
  const active = new Set<string>();
  for (const b of buyers) { const w = norm(b.wa); if (!w) continue; seen.set(w, (seen.get(w) ?? 0) + 1); if (b.on >= start) active.add(w); }
  const repeat = [...active].filter((w) => seen.get(w)! > 1).length;

  const firstOf = new Map(firsts.map((f) => [f.id, f.first]));
  const tracked = prods.filter((p) => p.stockQuantity != null);
  const recent = cut(d90, today);
  const advice = tracked.map((p) => {
    const mine = recent.filter((r) => r.i.productId === p.id);
    const first = firstOf.get(p.id);
    return restock({ id: p.id, name: p.name, stock: p.stockQuantity, minStock: p.minStock, leadTimeDays: p.leadTimeDays, cost: p.costPrice,
      sold90: mine.reduce((n, r) => n + r.i.quantity, 0), sold30: mine.filter((r) => r.s.soldOn >= d30).reduce((n, r) => n + r.i.quantity, 0), ageDays: first ? diff(first, today) + 1 : null });
  });
  const buy = advice.filter((a) => a.suggest > 0).sort((a, b) => (a.priority === b.priority ? b.perDay - a.perDay : a.priority === "urgent" ? -1 : 1));
  const budget = buy.reduce((n, a) => n + (a.estCost ?? 0), 0);
  const slow = advice.filter((a) => a.sold90 === 0 && (a.stock ?? 0) > 0).sort((a, b) => (b.cost ?? 0) * b.stock! - (a.cost ?? 0) * a.stock!);
  const stuck = slow.reduce((n, a) => n + (a.cost ?? 0) * a.stock!, 0);
  const untracked = prods.length - tracked.length;

  const insight: string[] = [];
  if (top[0]) insight.push(`${top[0].name} penyumbang omzet terbesar: ${Math.round((top[0].revenue / Math.max(1, now.rev)) * 100)}% dari total.`);
  const c = change(now.rev, prev.rev);
  if (c != null && Math.abs(c) >= 10) insight.push(`Omzet ${c > 0 ? "naik" : "turun"} ${Math.abs(c).toFixed(0)}% dibanding ${days} hari sebelumnya.`);
  const urgent = buy.filter((a) => a.priority === "urgent");
  if (urgent.length) insight.push(`${urgent.length} produk laku berisiko kosong sebelum kiriman tiba: ${urgent.slice(0, 3).map((a) => a.name).join(", ")}.`);
  if (stuck > 0) insight.push(`${formatIDR(stuck)} modal tertahan di produk yang tidak terjual 90 hari. Pertimbangkan promo sebelum membeli lagi.`);
  const best = [...weekday].sort((a, b) => b.value - a.value)[0];
  if (now.trx >= 10 && best.value > 1.2 * (now.units / 7)) insight.push(`Hari ${best.label} paling banyak unit terjual (${best.value}). Cocok untuk jadwal posting.`);
  const box = "rounded-[1.75rem] bg-white/80 p-6 ring-1 ring-deep-forest/[0.07]";

  return (
    <>
      <h1>Business Intelligence</h1>
      <p className="mt-2 max-w-[65ch] text-sm text-muted">Dihitung dari penjualan yang tercatat, tanpa AI. Transaksi batal tidak ikut.</p>
      <RangeForm action="/admin/bisnis" start={start} end={end} />
      <ul className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <li className="col-span-2 xl:col-span-1"><Stat dark label="Omzet" value={formatIDR(now.rev)} note={vs(now.rev, prev.rev)} /></li>
        <li className="col-span-2 xl:col-span-1"><Stat label="Laba kotor" value={formatIDR(now.profit)} note={now.noCost ? `${now.noCost} baris tanpa modal tidak dihitung` : vs(now.profit, prev.profit)} /></li>
        <li><Stat label="Unit terjual" value={now.units} note={vs(now.units, prev.units)} /></li>
        <li><Stat label="Rata-rata transaksi" value={formatIDR(now.aov)} note={`${now.trx} transaksi`} /></li>
      </ul>

      {insight.length > 0 && <section className="grain mt-4 rounded-[1.75rem] bg-deep-forest p-6 text-ivory"><h2 className="text-2xl text-ivory">Yang perlu diketahui</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ivory/85">{insight.map((t) => <li key={t}>{t}</li>)}</ul></section>}

      <section id="restock" className="mt-10 scroll-mt-6">
        <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="text-3xl">Rekomendasi restock</h2>{buy.length > 0 && <p className="text-sm text-muted">Perkiraan modal <b className="text-deep-forest">{formatIDR(budget)}</b>{buy.some((a) => a.estCost == null) && ", belum termasuk produk tanpa harga modal"}</p>}</div>
        <p className="mt-1 max-w-[70ch] text-sm text-muted">Laju jual 90 hari terakhir, bobot lebih besar pada 30 hari. Jumlah saran cukup untuk masa kirim ditambah 30 hari. {untracked > 0 && `${untracked} produk belum dilacak stoknya dan tidak ikut dihitung.`}</p>
        {buy.length === 0 ? <div className="mt-4"><EmptyState title="Belum ada yang perlu dibeli" description={recent.length ? "Stok produk yang laku masih cukup." : "Belum ada penjualan 90 hari terakhir untuk dihitung."} /></div> : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white"><table className="w-full min-w-[48rem] text-left text-sm">
            <thead><tr><th className="p-3">Produk</th><th className="p-3">Prioritas</th><th className="p-3 text-right">Stok</th><th className="p-3 text-right">Terjual 30/90 hari</th><th className="p-3 text-right">Saran beli</th><th className="p-3 text-right">Modal</th><th className="p-3">Keyakinan data</th></tr></thead>
            <tbody>{buy.map((a) => <tr key={a.id} className="border-t border-line">
              <td className="p-3"><div className="flex items-center gap-3"><Thumb src={thumbs.get(a.id)} seed={a.id} /><div><Link href={`/admin/stok/${a.id}`} className="font-semibold text-deep-forest hover:underline">{a.name}</Link><p className="text-xs text-muted">{a.reason}</p></div></div></td>
              <td className="p-3"><Badge tone={a.priority === "urgent" ? "error" : "warning"}>{a.priority === "urgent" ? "Segera" : "Rencanakan"}</Badge></td>
              <td className="p-3 text-right tabular-nums">{a.stock}</td><td className="p-3 text-right tabular-nums">{a.sold30} / {a.sold90}</td>
              <td className="p-3 text-right font-display text-xl font-semibold tabular-nums">{a.suggest}</td><td className="p-3 text-right tabular-nums">{a.estCost == null ? "–" : formatIDR(a.estCost)}</td>
              <td className="p-3 capitalize text-muted">{a.confidence}</td></tr>)}</tbody>
          </table></div>)}
      </section>

      {cur.length === 0 ? <div className="mt-10"><EmptyState title="Belum ada penjualan di periode ini" description="Grafik dan peringkat muncul setelah ada transaksi." action={<Button icon="plus" href="/admin/penjualan/baru">Catat penjualan</Button>} /></div> : (
        <>
          <section className={`${box} mt-10`}><h2 className="text-2xl">Omzet harian (ribu rupiah)</h2><div className="mt-4"><LineChart title="Omzet harian" dates={dates} series={[{ label: "Omzet", values: dates.map((d) => Math.round((perDay.get(d) ?? 0) / 1000)), color: "var(--color-forest)" }]} /></div></section>
          <section className="mt-10"><h2 className="text-3xl">Produk terlaris</h2><p className="mt-1 text-sm text-muted">Kelas A menyumbang sekitar 80% omzet, B 15%, C sisanya.</p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white"><table className="w-full text-left text-sm"><thead><tr><th className="p-3">Produk</th><th className="p-3">Kelas</th><th className="p-3 text-right">Unit</th><th className="p-3 text-right">Omzet</th></tr></thead><tbody>{top.slice(0, 15).map((t) => <tr key={t.id} className="border-t border-line"><td className="p-3 font-semibold"><span className="flex items-center gap-3"><Thumb src={thumbs.get(t.id)} seed={t.id} />{t.name}</span></td><td className="p-3"><Badge tone={t.cls === "A" ? "success" : t.cls === "B" ? "neutral" : "muted"}>{t.cls}</Badge></td><td className="p-3 text-right tabular-nums">{t.units}</td><td className="p-3 text-right tabular-nums">{formatIDR(Math.round(t.revenue))}</td></tr>)}</tbody></table></div></section>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <section className={box}><h2 className="text-2xl">Kanal</h2><Bars rows={group((r) => CHANNEL_LABEL[r.s.channel])} fmt={formatIDR} /></section>
            <section className={box}><h2 className="text-2xl">Kategori</h2><Bars rows={group((r) => r.category)} fmt={formatIDR} /></section>
            <section className={box}><h2 className="text-2xl">Unit per hari</h2><Bars rows={weekday} fmt={String} /></section>
            <section className={box}><h2 className="text-2xl">Pelanggan</h2>{active.size ? <><p className="mt-4 font-display text-4xl font-semibold text-deep-forest">{repeat} dari {active.size}</p><p className="mt-1 text-sm text-muted">pembeli dengan nomor WA pernah membeli lebih dari sekali.</p></> : <p className="mt-4 text-sm text-muted">Isi nomor WhatsApp saat mencatat penjualan untuk melihat pelanggan berulang.</p>}</section>
          </div>
        </>)}

      {slow.length > 0 && <section className="mt-10"><h2 className="text-3xl">Produk lambat</h2><p className="mt-1 text-sm text-muted">Ada stok, tidak terjual 90 hari. Modal tertahan {formatIDR(stuck)}.</p>
        <ul className="mt-4 divide-y divide-deep-forest/10 rounded-[1.75rem] bg-white/80 px-5 ring-1 ring-deep-forest/[0.07]">{slow.slice(0, 10).map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><Link href={`/admin/stok/${a.id}`} className="flex items-center gap-3 font-semibold text-deep-forest hover:underline"><Thumb src={thumbs.get(a.id)} seed={a.id} />{a.name}</Link><span className="text-muted">{a.stock} unit{a.cost != null && `, ${formatIDR(a.cost * a.stock!)}`}</span><Link href={`/admin/caption?produk=${a.id}&tujuan=promo`} className="inline-flex min-h-10 items-center rounded-full bg-soft-sage px-4 font-semibold text-deep-forest">Buat caption promo</Link></li>)}</ul></section>}
    </>
  );
}
