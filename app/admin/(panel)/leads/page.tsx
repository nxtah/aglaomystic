import { desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Pagination } from "@/components/admin/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inquiries, products } from "@/lib/db/schema";
import { STATUS_LABEL, TYPE_LABEL } from "./labels";
import { leadsWhere } from "./query";

export const metadata = { title: "Leads | Admin" };
const PAGE_SIZE = 20;

export default async function LeadsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = leadsWhere(sp);
  const [rows, [{ total }]] = await Promise.all([
    db.select({ id: inquiries.id, name: inquiries.customerName, phone: inquiries.whatsappNumber, type: inquiries.inquiryType, status: inquiries.status, createdAt: inquiries.createdAt, product: products.name })
      .from(inquiries).leftJoin(products, eq(products.id, inquiries.productId)).where(where).orderBy(desc(inquiries.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(inquiries).where(where),
  ]);
  const clean = Object.fromEntries(Object.entries(sp).filter(([k, v]) => v && k !== "page")) as Record<string, string>;
  const href = (p: number) => `/admin/leads?${new URLSearchParams({ ...clean, page: String(p) })}`;
  const ctl = "min-h-11 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage";
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-4xl">Leads</h1>
        <Button href={`/admin/export-leads?${new URLSearchParams(clean)}`} variant="secondary">Ekspor CSV</Button>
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
        <Button type="submit" variant="secondary">Terapkan</Button>
      </form>
      <div className="mt-6">
        {rows.length === 0 ? <EmptyState title="Belum ada lead" description="Inquiry dari formulir kontak muncul di sini." /> : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted"><tr><th className="p-3">Tanggal</th><th className="p-3">Nama</th><th className="p-3">WhatsApp</th><th className="p-3">Jenis</th><th className="p-3">Produk</th><th className="p-3">Status</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="p-3 whitespace-nowrap">{r.createdAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })}</td>
                    <td className="p-3 font-medium"><Link href={`/admin/leads/${r.id}`} className="underline">{r.name}</Link></td>
                    <td className="p-3">{r.phone}</td><td className="p-3">{TYPE_LABEL[r.type]}</td><td className="p-3">{r.product ?? "–"}</td>
                    <td className="p-3"><Badge tone={r.status === "new" ? "success" : r.status === "spam" ? "error" : "neutral"}>{STATUS_LABEL[r.status]}</Badge></td>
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
