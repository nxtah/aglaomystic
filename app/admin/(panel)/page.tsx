import { and, count, eq, gte, sql } from "drizzle-orm";
import Link from "next/link";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { analyticsEvents, expenses, incomeEntries, inquiries, products } from "@/lib/db/schema";
import { formatIDR } from "@/lib/format";

export const metadata = { title: "Dashboard Admin" };

const RANGES = [7, 30, 90];

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ hari?: string }> }) {
  await requireAdmin();
  const requested = Number((await searchParams).hari);
  const hari = RANGES.includes(requested) ? requested : 30;
  const since = new Date();
  since.setDate(since.getDate() - hari);

  const ev = (name: "page_view" | "whatsapp_cta_click" | "inquiry_form_submitted") =>
    db.select({ n: count() }).from(analyticsEvents).where(and(eq(analyticsEvents.eventName, name), gte(analyticsEvents.createdAt, since)));
  const sinceDay = since.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const sumOf = (c: typeof incomeEntries.amount | typeof expenses.amount) => sql<number>`coalesce(sum(${c}), 0)`.mapWith(Number);
  const [[visits], [clicks], [submitted], [newLeads], [published], [inc], [exp]] = await Promise.all([
    ev("page_view"),
    ev("whatsapp_cta_click"),
    ev("inquiry_form_submitted"),
    db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, "new")),
    db.select({ n: count() }).from(products).where(eq(products.status, "published")),
    db.select({ n: count(), total: sumOf(incomeEntries.amount) }).from(incomeEntries).where(gte(incomeEntries.incomeDate, sinceDay)),
    db.select({ n: count(), total: sumOf(expenses.amount) }).from(expenses).where(gte(expenses.expenseDate, sinceDay)),
  ]);

  const cards = [
    ["Kunjungan halaman", visits.n, `${hari} hari terakhir`],
    ["Klik WhatsApp", clicks.n, `${hari} hari terakhir`],
    ["Inquiry terkirim", submitted.n, `${hari} hari terakhir`],
    ["Lead berstatus baru", newLeads.n, "Semua waktu"],
    ["Produk terbit", published.n, "Saat ini"],
    ...(inc.n + exp.n > 0 ? [["Arus kas bersih", formatIDR(inc.total - exp.total), `Pemasukan ${formatIDR(inc.total)} dikurangi pengeluaran ${formatIDR(exp.total)}`] as const] : []),
  ];

  return (
    <>
      <h1 className="text-4xl">Dashboard</h1>
      <nav aria-label="Rentang tanggal" className="mt-3 flex gap-2 text-sm">
        {RANGES.map((r) => (
          <Link key={r} href={`/admin?hari=${r}`} aria-current={r === hari ? "true" : undefined} className={`inline-flex min-h-10 items-center rounded-full px-4 ${r === hari ? "bg-deep-forest text-ivory" : "bg-white ring-1 ring-deep-forest/10 hover:bg-soft-sage"}`}>{r} hari</Link>
        ))}
      </nav>
      <p className="mt-2 text-xs text-muted">Sejak {since.toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" })}. Inquiry bukan penjualan.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, n, note], i) => (
          <li key={label} className={`relative overflow-hidden rounded-[1.75rem] p-6 ${i === 0 ? "grain bg-deep-forest text-ivory" : "bg-white/80 ring-1 ring-deep-forest/[0.07]"}`}>
            {i === 0 && <AglaoLeaf aria-hidden variant="red" seed={12} className="pointer-events-none absolute -bottom-12 -right-6 h-40 w-auto rotate-[-20deg] opacity-90" />}
            <p className={`relative text-sm ${i === 0 ? "text-ivory/70" : "text-muted"}`}>{label}</p>
            <p className={`relative mt-3 font-display text-5xl font-semibold tracking-[-0.04em] ${i === 0 ? "text-ivory" : "text-deep-forest"}`}>{n}</p>
            <p className={`relative mt-2 text-xs ${i === 0 ? "text-ivory/60" : "text-muted"}`}>{note}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
