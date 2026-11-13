import { and, count, countDistinct, desc, eq, gte, isNotNull, lt, sql } from "drizzle-orm";
import { LineChart } from "@/components/admin/LineChart";
import { RangeForm } from "@/components/admin/RangeForm";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { analyticsEvents, products } from "@/lib/db/schema";
import { parseRange } from "@/lib/finance";

export const metadata = { title: "Analitik | Admin" };
const EVENTS = { page_view: "Kunjungan halaman", whatsapp_cta_click: "Klik WhatsApp", inquiry_form_submitted: "Inquiry terkirim" } as const;
type Ev = keyof typeof EVENTS;

export default async function Analitik({ searchParams }: { searchParams: Promise<{ dari?: string; sampai?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { start, end } = parseRange(sp.dari, sp.sampai, new Date());
  const from = new Date(`${start}T00:00:00+07:00`);
  const to = new Date(new Date(`${end}T00:00:00+07:00`).getTime() + 86_400_000);
  const inRange = and(gte(analyticsEvents.createdAt, from), lt(analyticsEvents.createdAt, to));
  const day = sql<string>`to_char(${analyticsEvents.createdAt} at time zone 'Asia/Jakarta', 'YYYY-MM-DD')`;

  const [totals, [sessions], daily, topPaths, placements, topProducts] = await Promise.all([
    db.select({ e: analyticsEvents.eventName, n: count() }).from(analyticsEvents).where(inRange).groupBy(analyticsEvents.eventName),
    db.select({ n: countDistinct(analyticsEvents.anonymousSessionId) }).from(analyticsEvents).where(and(inRange, eq(analyticsEvents.eventName, "page_view"))),
    db.select({ d: day, e: analyticsEvents.eventName, n: count() }).from(analyticsEvents).where(inRange).groupBy(day, analyticsEvents.eventName),
    db.select({ path: analyticsEvents.path, n: count() }).from(analyticsEvents).where(and(inRange, eq(analyticsEvents.eventName, "page_view"))).groupBy(analyticsEvents.path).orderBy(desc(count())).limit(10),
    db.select({ p: analyticsEvents.placement, n: count() }).from(analyticsEvents).where(and(inRange, eq(analyticsEvents.eventName, "whatsapp_cta_click"))).groupBy(analyticsEvents.placement).orderBy(desc(count())),
    db.select({ name: products.name, n: count() }).from(analyticsEvents).innerJoin(products, eq(products.id, analyticsEvents.productId))
      .where(and(inRange, eq(analyticsEvents.eventName, "inquiry_form_submitted"), isNotNull(analyticsEvents.productId))).groupBy(products.name).orderBy(desc(count())).limit(10),
  ]);

  const total = (e: Ev) => totals.find((t) => t.e === e)?.n ?? 0;
  const dates: string[] = [];
  for (let t = Date.parse(`${start}T00:00:00Z`); t <= Date.parse(`${end}T00:00:00Z`); t += 86_400_000) dates.push(new Date(t).toISOString().slice(0, 10));
  const seriesOf = (e: Ev) => dates.map((d) => daily.find((r) => r.d === d && r.e === e)?.n ?? 0);
  const hasData = totals.length > 0;
  const conv = total("page_view") ? ((total("inquiry_form_submitted") / sessions.n) * 100).toFixed(1) : null;

  return (
    <>
      <h1 className="text-4xl">Analitik</h1>
      <RangeForm action="/admin/analitik" start={start} end={end} />
      <p className="mt-2 text-xs text-muted">Periode {start} s.d. {end} (WIB). Klik WhatsApp dan inquiry terkirim dihitung terpisah; keduanya bukan penjualan. Bot dan halaman admin tidak dihitung.</p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(EVENTS) as Ev[]).map((e) => <li key={e}><Card><p className="text-sm text-muted">{EVENTS[e]}</p><p className="mt-2 font-serif text-4xl">{total(e)}</p></Card></li>)}
        <li><Card><p className="text-sm text-muted">Sesi unik</p><p className="mt-2 font-serif text-4xl">{sessions.n}</p><p className="mt-1 text-xs text-muted">{conv ? `${conv}% sesi mengirim inquiry` : "Belum ada kunjungan"}</p></Card></li>
      </ul>

      {!hasData ? (
        <div className="mt-8"><EmptyState title="Belum ada data di periode ini" description="Kunjungan tercatat otomatis dari situs publik. Coba perluas rentang tanggal." /></div>
      ) : (
        <>
          <section className="mt-8 rounded-xl border border-line bg-white p-4">
            <h2 className="text-2xl">Tren harian</h2>
            <LineChart title={`Tren harian ${start} sampai ${end}`} dates={dates} series={[
              { label: "Kunjungan", values: seriesOf("page_view"), color: "var(--color-forest)" },
              { label: "Klik WA", values: seriesOf("whatsapp_cta_click"), color: "var(--color-sage)", dash: "6 4" },
              { label: "Inquiry", values: seriesOf("inquiry_form_submitted"), color: "var(--color-charcoal)", dash: "2 3" },
            ]} />
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-muted">Lihat sebagai tabel</summary>
              <div className="mt-2 max-h-72 overflow-auto">
                <table className="w-full text-left"><thead className="text-muted"><tr><th className="p-2">Tanggal</th><th className="p-2">Kunjungan</th><th className="p-2">Klik WA</th><th className="p-2">Inquiry</th></tr></thead>
                  <tbody>{dates.map((d, i) => <tr key={d} className="border-t border-line"><td className="p-2">{d}</td><td className="p-2">{seriesOf("page_view")[i]}</td><td className="p-2">{seriesOf("whatsapp_cta_click")[i]}</td><td className="p-2">{seriesOf("inquiry_form_submitted")[i]}</td></tr>)}</tbody>
                </table>
              </div>
            </details>
          </section>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <TopList title="Halaman teratas" rows={topPaths.map((r) => [r.path ?? "–", r.n])} />
            <TopList title="Klik WhatsApp per posisi" rows={placements.map((r) => [r.p ?? "–", r.n])} />
            <TopList title="Produk paling banyak ditanyakan" rows={topProducts.map((r) => [r.name, r.n])} />
          </div>
        </>
      )}
      <p className="mt-8 text-xs text-muted">Data event disimpan tanpa IP. Retensi yang disarankan: 13 bulan (hapus manual atau via job terjadwal).</p>
    </>
  );
}

function TopList({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <section className="rounded-xl border border-line bg-white p-4">
      <h2 className="text-xl">{title}</h2>
      {rows.length === 0 ? <p className="mt-2 text-sm text-muted">Belum ada data.</p> : (
        <ol className="mt-3 space-y-2 text-sm">{rows.map(([k, n]) => <li key={k} className="flex justify-between gap-3"><span className="truncate">{k}</span><span className="tabular-nums">{n}</span></li>)}</ol>
      )}
    </section>
  );
}
