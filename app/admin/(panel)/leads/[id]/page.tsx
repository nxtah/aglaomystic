import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inquiries, products } from "@/lib/db/schema";
import { TYPE_LABEL } from "../labels";
import { LeadForm } from "./LeadForm";

export default async function LeadDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [l] = await db.select({ i: inquiries, product: products.name }).from(inquiries).leftJoin(products, eq(products.id, inquiries.productId)).where(eq(inquiries.id, id));
  if (!l) notFound();
  const i = l.i;
  const rows: [string, string | null][] = [
    ["Nama", i.customerName], ["WhatsApp", i.whatsappNumber], ["Email", i.email], ["Jenis", TYPE_LABEL[i.inquiryType]], ["Produk", l.product],
    ["Pesan", i.message], ["Area", i.serviceArea], ["Alamat", i.address], ["Halaman asal", i.sourcePath],
    ["Kampanye", [i.utmSource, i.utmMedium, i.utmCampaign].filter(Boolean).join(" / ") || null],
    ["Masuk", i.createdAt.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" })],
  ];
  return (
    <>
      <h1 className="text-4xl">Lead #{i.id}</h1>
      <dl className="mt-6 grid max-w-2xl gap-x-6 gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
        {rows.map(([k, v]) => (<div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="whitespace-pre-line">{v || "–"}</dd></div>))}
      </dl>
      <div className="mt-8 flex flex-wrap gap-2"><Button href={`/admin/caption?lead=${i.id}`}>Buat pesan AI</Button><Button href={`/admin/penjualan/baru?lead=${i.id}`} variant="secondary">Catat penjualan</Button></div>
      <h2 className="mt-10 mb-4 text-2xl">Tindak lanjut</h2>
      <LeadForm id={i.id} status={i.status} notes={i.adminNotes ?? ""} />
    </>
  );
}
