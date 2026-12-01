import { Icon } from "@/components/ui/Icon";
import { productThumbs } from "@/lib/queries/thumbs";
import { Thumb } from "@/components/admin/Thumb";
import { desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Pagination } from "@/components/admin/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inquiries, products } from "@/lib/db/schema";
import { STATUS_LABEL, TYPE_LABEL, sourceLabel, statusTone } from "./labels";
import { leadsWhere } from "./query";

export const metadata = { title: "Leads | Admin" };
const PAGE_SIZE = 20;

export default async function LeadsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = leadsWhere(sp);
  const [rows, [{ total }]] = await Promise.all([
    db.select({ id: inquiries.id, name: inquiries.customerName, phone: inquiries.whatsappNumber, type: inquiries.inquiryType, status: inquiries.status, createdAt: inquiries.createdAt, product: products.name, productId: inquiries.productId, source: inquiries.sourcePath })
      .from(inquiries).leftJoin(products, eq(products.id, inquiries.productId)).where(where).orderBy(desc(inquiries.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(inquiries).where(where),
  ]);
  const thumbs = await productThumbs(rows.flatMap((r) => (r.productId ? [r.productId] : [])));
  const clean = Object.fromEntries(Object.entries(sp).filter(([k, v]) => v && k !== "page")) as Record<string, string>;
  const href = (p: number) => `/admin/leads?${new URLSearchParams({ ...clean, page: String(p) })}`;
  const ctl = "min-h-11 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Leads</h1>
        <div className="flex flex-wrap gap-2"><a href={`/admin/export-leads?${new URLSearchParams(clean)}`} className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold text-deep-forest ring-1 ring-inset ring-deep-forest/25 hover:bg-soft-sage"><Icon name="download" />Ekspor CSV</a><Button icon="plus" href="/admin/leads/baru">Tambah lead</Button></div>
      </div>
      <p className="mt-1 text-xs text-muted">Inquiry belum tentu penjualan. {total} data sesuai filter.</p>
      <form role="search" className="mt-5 flex flex-wrap items-end gap-3">
        <label className="sr-only" htmlFor="q">Cari</label><input id="q" name="q" defaultValue={sp.q} placeholder="Nama atau nomor" className={ctl} />
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={sp.status ?? ""} className={ctl}><option value="">Semua status</option>{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <label className="sr-only" htmlFor="jenis">Jenis</label>
        <select id="jenis" name="jenis" defaultValue={sp.jenis ?? ""} className={ctl}><option value="">Semua jenis</option>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <label className="text-xs text-muted">Dari<input type="date" name="dari" defaultValue={sp.dari} className={`${ctl} ml-2`} /></label>
        <label className="text-xs text-muted">Sampai<input type="date" name="sampai" defaultValue={sp.sampai} className={`${ctl} ml-2`} /></label>
        <Button icon="filter" type="submit" variant="secondary">Terapkan</Button>
      </form>
      <div className="mt-6">
        {rows.length === 0 ? <EmptyState title="Belum ada lead" description="Inquiry dari formulir kontak muncul di sini, atau tambahkan sendiri." action={<Button icon="plus" href="/admin/leads/baru">Tambah lead</Button>} /> : (
          <ul className="divide-y divide-deep-forest/10 rounded-[1.75rem] bg-white/80 px-4 ring-1 ring-deep-forest/[0.07] sm:px-5">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center gap-2 py-3">
                <Link href={`/admin/leads/${r.id}`} className="group flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-2">
                  <span className="flex min-w-52 flex-1 items-center gap-3">
                    <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-deep-forest font-display font-semibold text-ivory">{r.name.slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0"><span className="block truncate font-semibold text-deep-forest group-hover:underline">{r.name}</span><span className="block text-xs text-muted">{r.phone}</span></span>
                  </span>
                  <span className="flex w-52 items-center gap-2 text-sm">{r.productId && <Thumb src={thumbs.get(r.productId)} seed={r.productId} className="size-9 rounded-xl" />}<span className="min-w-0"><span className="block truncate">{r.product ?? TYPE_LABEL[r.type]}</span><span className="block truncate text-xs text-muted">{sourceLabel(r.source) ?? TYPE_LABEL[r.type]}</span></span></span>
                  <span className="w-36"><Badge tone={statusTone(r.status)}>{STATUS_LABEL[r.status]}</Badge></span>
                  <span className="w-32 text-xs text-muted">{r.createdAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })}</span>
                </Link>
                <a href={`https://wa.me/${r.phone.replace(/\D/g, "").replace(/^0/, "62")}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${r.name}`} title="Buka WhatsApp" className="grid size-11 shrink-0 place-items-center rounded-full bg-soft-sage text-deep-forest"><Icon name="chat" /></a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / PAGE_SIZE))} href={href} />
    </>
  );
}
