import { productThumbs } from "@/lib/queries/thumbs";
import { Thumb } from "@/components/admin/Thumb";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Stat } from "@/components/admin/Stat";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saleItems, sales } from "@/lib/db/schema";
import { formatIDR } from "@/lib/format";
import { CHANNEL_LABEL } from "@/lib/stock";
import { voidSale } from "../actions";

export const metadata = { title: "Detail penjualan | Admin" };

export default async function SaleDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [s] = await db.select().from(sales).where(eq(sales.id, id));
  if (!s) notFound();
  const items = await db.select().from(saleItems).where(eq(saleItems.saleId, id));
  const thumbs = await productThumbs(items.map((i) => i.productId));
  const known = items.every((i) => i.unitCost != null);
  const profit = s.total - items.reduce((n, i) => n + (i.unitCost ?? 0) * i.quantity, 0);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><h1>Penjualan #{s.id}</h1>{s.voidedAt && <Badge tone="error">Dibatalkan</Badge>}</div><Button icon="plus" href="/admin/penjualan/baru">Catat lagi</Button></div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3"><li><Stat dark label="Total" value={formatIDR(s.total)} note={s.discount ? `Diskon ${formatIDR(s.discount)}` : "Tanpa diskon"} /></li><li><Stat label="Laba kotor" value={known ? formatIDR(profit) : "–"} note={known ? "Total dikurangi modal" : "Ada produk tanpa harga modal"} /></li><li><Stat label="Kanal" value={CHANNEL_LABEL[s.channel]} note={s.soldOn} /></li></ul>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-white"><table className="w-full text-left text-sm"><thead><tr><th className="p-3">Produk</th><th className="p-3 text-right">Jumlah</th><th className="p-3 text-right">Harga</th><th className="p-3 text-right">Subtotal</th></tr></thead>
        <tbody>{items.map((i) => <tr key={i.id} className="border-t border-line"><td className="p-3"><Link href={`/admin/stok/${i.productId}`} className="flex items-center gap-3 font-semibold hover:underline"><Thumb src={thumbs.get(i.productId)} seed={i.productId} />{i.productName}</Link></td><td className="p-3 text-right">{i.quantity}</td><td className="p-3 text-right tabular-nums">{formatIDR(i.unitPrice)}</td><td className="p-3 text-right tabular-nums">{formatIDR(i.unitPrice * i.quantity)}</td></tr>)}</tbody></table></div>
      <p className="mt-5 text-sm text-muted">{[s.customerName, s.whatsappNumber, s.note].filter(Boolean).join(", ") || "Tanpa data pembeli"}{s.inquiryId && <>, <Link className="underline" href={`/admin/leads/${s.inquiryId}`}>Lead #{s.inquiryId}</Link></>}</p>
      {!s.voidedAt && <form action={voidSale.bind(null, s.id)} className="mt-8"><DeleteButton icon="undo" label="Batalkan penjualan" title={`Batalkan penjualan #${s.id}?`} description="Stok dikembalikan dan pemasukan terkait dihapus. Catatan penjualan tetap tersimpan." /></form>}
    </>
  );
}
