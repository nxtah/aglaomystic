import { and, count, eq, gte, sql } from "drizzle-orm";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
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
          <Link key={r} href={`/admin?hari=${r}`} aria-current={r === hari ? "true" : undefined} className={`rounded-full px-3 py-1 ${r === hari ? "bg-forest text-ivory" : "border border-line"}`}>{r} hari</Link>
        ))}
      </nav>
      <p className="mt-2 text-xs text-muted">Sejak {since.toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" })}. Inquiry bukan penjualan.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, n, note]) => (
          <li key={label}><Card><p className="text-sm text-muted">{label}</p><p className="mt-2 font-serif text-4xl">{n}</p><p className="mt-1 text-xs text-muted">{note}</p></Card></li>
        ))}
      </ul>
    </>
  );
}
