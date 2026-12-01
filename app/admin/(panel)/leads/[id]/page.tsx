import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Thumb } from "@/components/admin/Thumb";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inquiries, products } from "@/lib/db/schema";
import { productThumbs } from "@/lib/queries/thumbs";
import { deleteLead } from "../actions";
import { STATUS_LABEL, TYPE_LABEL, sourceLabel, statusTone } from "../labels";
import { LeadForm } from "./LeadForm";

export default async function LeadDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [l] = await db.select({ i: inquiries, product: products.name }).from(inquiries).leftJoin(products, eq(products.id, inquiries.productId)).where(eq(inquiries.id, id));
  if (!l) notFound();
  const i = l.i;
  const thumbs = await productThumbs(i.productId ? [i.productId] : []);
  const rows: [string, string | null][] = [
    ["WhatsApp", i.whatsappNumber], ["Email", i.email], ["Jenis", TYPE_LABEL[i.inquiryType]],
    ["Pesan", i.message], ["Area", i.serviceArea], ["Alamat", i.address], ["Asal", sourceLabel(i.sourcePath)],
    ["Kampanye", [i.utmSource, i.utmMedium, i.utmCampaign].filter(Boolean).join(" / ") || null],
    ["Masuk", i.createdAt.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" })],
  ];
  const box = "rounded-[1.75rem] bg-white/80 p-5 ring-1 ring-deep-forest/[0.07] sm:p-6";
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/admin/leads" className="underline">Leads</Link> / #{i.id}</nav>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-deep-forest font-display text-2xl font-semibold text-ivory">{i.customerName.slice(0, 1).toUpperCase()}</span>
        <div className="min-w-0"><h1 className="break-words">{i.customerName}</h1><div className="mt-1"><Badge tone={statusTone(i.status)}>{STATUS_LABEL[i.status]}</Badge></div></div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <a href={`https://wa.me/${i.whatsappNumber.replace(/\D/g, "").replace(/^0/, "62")}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-blush px-6 text-sm font-semibold text-deep-forest hover:bg-blush-soft"><Icon name="chat" />Buka WhatsApp</a>
        <Button icon="spark" href={`/admin/caption?lead=${i.id}`}>Buat pesan AI</Button>
        <Button icon="bag" href={`/admin/penjualan/baru?lead=${i.id}`} variant="secondary">Catat penjualan</Button>
        <Button icon="edit" href={`/admin/leads/${i.id}/ubah`} variant="secondary">Ubah data</Button>
      </div>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className={box}>
          <h2 className="text-2xl">Data lead</h2>
          {l.product && <Link href={`/admin/produk/${i.productId}`} className="mt-4 flex items-center gap-3 rounded-2xl bg-soft-sage/60 p-3"><Thumb src={thumbs.get(i.productId!)} seed={i.productId!} /><span><span className="block text-xs text-muted">Produk diminati</span><span className="font-semibold text-deep-forest">{l.product}</span></span></Link>}
          <dl className="mt-4 divide-y divide-deep-forest/10 text-sm">
            {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr]"><dt className="text-muted">{k}</dt><dd className="whitespace-pre-line break-words">{v}</dd></div>)}
          </dl>
        </section>
        <section className={box}><h2 className="mb-4 text-2xl">Tindak lanjut</h2><LeadForm key={i.updatedAt.getTime()} id={i.id} status={i.status} notes={i.adminNotes ?? ""} /></section>
      </div>
      <form action={deleteLead.bind(null, i.id)} className="mt-8"><DeleteButton label="Hapus lead" title={`Hapus lead ${i.customerName}?`} description="Dihapus permanen. Penjualan dan pemasukan yang terkait tetap tersimpan." /></form>
    </>
  );
}
