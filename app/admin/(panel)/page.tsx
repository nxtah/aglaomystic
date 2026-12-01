import { productThumbs } from "@/lib/queries/thumbs";
import { Thumb } from "@/components/admin/Thumb";
import { and, asc, count, desc, eq, gte, lte, ne, sql } from "drizzle-orm";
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
  const queue = db.select({ id: inquiries.id, name: inquiries.customerName, type: inquiries.inquiryType, at: inquiries.createdAt })
    .from(inquiries).where(eq(inquiries.status, "new")).orderBy(desc(inquiries.createdAt)).limit(5);
  const [[visits], [clicks], [submitted], [newLeads], [published], [inc], [exp], leads, lowStock] = await Promise.all([
    ev("page_view"),
    ev("whatsapp_cta_click"),
    ev("inquiry_form_submitted"),
    db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, "new")),
    db.select({ n: count() }).from(products).where(eq(products.status, "published")),
    db.select({ n: count(), total: sumOf(incomeEntries.amount) }).from(incomeEntries).where(gte(incomeEntries.incomeDate, sinceDay)),
    db.select({ n: count(), total: sumOf(expenses.amount) }).from(expenses).where(gte(expenses.expenseDate, sinceDay)),
    queue,
    db.select({ id: products.id, name: products.name, stock: products.stockQuantity }).from(products).where(and(ne(products.status, "archived"), lte(products.stockQuantity, products.minStock))).orderBy(asc(products.stockQuantity)).limit(8),
  ]);
  const thumbs = await productThumbs(lowStock.map((p) => p.id));
  const typeLabel = { product: "Tanya produk", consultation: "Konsultasi", service: "Layanan offline", general: "Lainnya" } as const;
  const actions = [
    ["/admin/penjualan/baru", "Catat penjualan", "red"],
    ["/admin/stok", "Kelola stok", "silver"],
    ["/admin/caption", "Buat caption AI", "emerald"],
    ["/admin/keuangan#catat-pengeluaran", "Catat pengeluaran", "lipstick"],
  ] as const;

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jakarta" })}</p>
          <h1 className="mt-1">Dashboard</h1>
        </div>
        <nav aria-label="Rentang tanggal" className="flex gap-1 rounded-full bg-white p-1 text-sm ring-1 ring-deep-forest/10">
          {RANGES.map((r) => (
            <Link key={r} href={`/admin?hari=${r}`} aria-current={r === hari ? "true" : undefined} className={`inline-flex min-h-10 items-center rounded-full px-4 ${r === hari ? "bg-deep-forest text-ivory" : "hover:bg-soft-sage"}`}>{r} hari</Link>
          ))}
        </nav>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Antrean: hal pertama yang perlu dikerjakan admin */}
        <section aria-labelledby="queue" className="rounded-[1.75rem] bg-white/80 p-6 ring-1 ring-deep-forest/[0.07]">
          <div className="flex items-center justify-between gap-3">
            <h2 id="queue" className="text-2xl">Perlu ditindak</h2>
            <Link href="/admin/leads?status=new" className="text-sm font-semibold text-deep-forest underline decoration-blush decoration-2 underline-offset-4">Semua lead baru</Link>
          </div>
          {leads.length === 0 ? (
            <div className="mt-6 flex items-center gap-4 rounded-2xl bg-soft-sage p-5">
              <AglaoLeaf aria-hidden variant="emerald" seed={9} className="h-14 w-auto rotate-12" />
              <p className="text-sm text-deep-forest">Tidak ada lead baru. Semua permintaan sudah ditindaklanjuti.</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-deep-forest/10">
              {leads.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads/${l.id}`} className="group flex min-h-14 items-center gap-3 py-3">
                    <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-deep-forest font-display text-sm font-semibold text-ivory">{l.name.slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-deep-forest group-hover:underline">{l.name}</span>
                      <span className="block text-xs text-muted">{typeLabel[l.type]} · {l.at.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })}</span>
                    </span>
                    <span className="rounded-full bg-blush-soft px-3 py-1 text-xs font-semibold text-deep-forest">Baru</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="quick" className="grid grid-cols-2 gap-3">
          <h2 id="quick" className="sr-only">Aksi cepat</h2>
          {actions.map(([href, label, leaf], i) => (
            <Link key={href} href={href} className="group relative flex min-h-28 flex-col justify-end overflow-hidden rounded-[1.5rem] bg-deep-forest p-4 text-ivory transition-transform duration-300 hover:-translate-y-0.5">
              <AglaoLeaf aria-hidden variant={leaf} seed={i * 3 + 5} className="pointer-events-none absolute -right-4 -top-8 h-24 w-auto rotate-[150deg] opacity-70 transition-transform duration-700 ease-(--ease-leaf) group-hover:rotate-[130deg]" />
              <svg aria-hidden viewBox="0 0 24 24" className="relative mb-2 size-5 text-blush" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
              <span className="relative text-sm font-semibold">{label}</span>
            </Link>
          ))}
        </section>
      </div>

      {lowStock.length > 0 && (
        <section aria-labelledby="low" className="mt-4 rounded-[1.75rem] bg-blush-soft p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="low" className="text-2xl">Stok perlu diisi</h2><Link href="/admin/bisnis#restock" className="text-sm font-semibold text-deep-forest underline underline-offset-4">Lihat saran restock</Link></div>
          <ul className="mt-4 flex flex-wrap gap-2">{lowStock.map((p) => <li key={p.id}><Link href={`/admin/stok/${p.id}`} className="inline-flex min-h-14 items-center gap-3 rounded-full bg-ivory py-1.5 pl-1.5 pr-5 text-sm text-deep-forest hover:bg-white"><Thumb src={thumbs.get(p.id)} seed={p.id} className="size-11 rounded-full" />{p.name}<b className={p.stock === 0 ? "text-error" : ""}>{p.stock === 0 ? "habis" : p.stock}</b></Link></li>)}</ul>
        </section>
      )}

      <p className="mt-10 text-xs text-muted">Sejak {since.toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" })}. Inquiry bukan penjualan.</p>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
