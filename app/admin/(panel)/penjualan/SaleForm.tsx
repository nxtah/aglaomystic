"use client";

import { Icon } from "@/components/ui/Icon";
import { Thumb } from "@/components/admin/Thumb";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { formatIDR } from "@/lib/format";
import { createSale, type SaleState } from "./actions";

type P = { id: number; name: string; price: number | null; stock: number | null; image: string | null };
type Row = { key: number; productId: string; quantity: string; unitPrice: string };

export function SaleForm({ products, today, submissionKey, lead, productId, channels }: { products: P[]; today: string; submissionKey: string; lead?: { id: number; name: string; phone: string }; productId?: number; channels: [string, string][] }) {
  const [state, action, pending] = useActionState<SaleState, FormData>(createSale, {});
  const start = products.find((p) => p.id === productId);
  const [rows, setRows] = useState<Row[]>([{ key: 0, productId: start ? String(start.id) : "", quantity: "1", unitPrice: start?.price != null ? String(start.price) : "" }]);
  const [discount, setDiscount] = useState("");
  // Isian dikendalikan state supaya tidak hilang saat server menolak (React mereset form setelah action).
  const [f, setF] = useState({ soldOn: today, channel: "whatsapp", customerName: lead?.name ?? "", whatsappNumber: lead?.phone ?? "", inquiryId: lead ? String(lead.id) : "", note: "" });
  const bind = (k: keyof typeof f) => ({ name: k, value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });
  const set = (key: number, v: Partial<Row>) => setRows(rows.map((r) => (r.key === key ? { ...r, ...v } : r)));
  const subtotal = rows.reduce((s, r) => s + (Number(r.quantity) || 0) * (Number(r.unitPrice) || 0), 0);
  const items = JSON.stringify(rows.filter((r) => r.productId).map((r) => ({ productId: Number(r.productId), quantity: Number(r.quantity), unitPrice: r.unitPrice === "" ? -1 : Number(r.unitPrice) })));
  return (
    <form action={action} className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
      <input type="hidden" name="submissionKey" value={submissionKey} /><input type="hidden" name="items" value={items} />
      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-2xl">Produk terjual</h2>
        <ul className="mt-4 space-y-4">
          {rows.map((r, n) => {
            const p = products.find((x) => String(x.id) === r.productId);
            const short = p?.stock != null && Number(r.quantity) > p.stock;
            return (
              <li key={r.key} className="grid grid-cols-[auto_1fr] gap-3 rounded-3xl bg-soft-sage/50 p-4 sm:grid-cols-[auto_1fr_5.5rem_9rem]">
                <Thumb src={p?.image} seed={p?.id ?? n} className={`h-16 w-14 self-end rounded-2xl ${p ? "" : "opacity-40"}`} />
                <div className="min-w-0">
                  <Select label={`Produk ${n + 1}`} value={r.productId} onChange={(e) => set(r.key, { productId: e.target.value, unitPrice: String(products.find((x) => String(x.id) === e.target.value)?.price ?? "") })} required error={short ? `Stok tersisa ${p!.stock}` : undefined}>
                    <option value="">Pilih produk</option>
                    {products.map((x) => <option key={x.id} value={x.id} disabled={x.stock === 0 || rows.some((o) => o.key !== r.key && o.productId === String(x.id))}>{x.name} ({x.stock == null ? "stok tak dilacak" : `stok ${x.stock}`})</option>)}
                  </Select>
                </div>
                <Input label="Jumlah" type="number" min={1} inputMode="numeric" value={r.quantity} onChange={(e) => set(r.key, { quantity: e.target.value })} required />
                <Input label="Harga satuan" type="number" min={0} inputMode="numeric" value={r.unitPrice} onChange={(e) => set(r.key, { unitPrice: e.target.value })} required />
                {rows.length > 1 && <button type="button" onClick={() => setRows(rows.filter((x) => x.key !== r.key))} className="col-span-full inline-flex min-h-11 items-center gap-2 justify-self-start text-sm font-semibold text-error"><Icon name="trash" />Hapus baris</button>}
              </li>
            );
          })}
        </ul>
        <Button icon="plus" type="button" variant="secondary" className="mt-4" onClick={() => setRows([...rows, { key: Math.max(...rows.map((r) => r.key)) + 1, productId: "", quantity: "1", unitPrice: "" }])}>Tambah produk</Button>
      </section>
      <div className="space-y-5">
        <section className="space-y-4 rounded-xl border border-line bg-white p-5">
          <h2 className="text-2xl">Detail</h2>
          <div className="grid grid-cols-2 gap-3"><Input label="Tanggal" type="date" max={today} required {...bind("soldOn")} /><Select label="Kanal" {...bind("channel")}>{channels.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></div>
          <Input label="Nama pembeli (opsional)" {...bind("customerName")} /><Input label="WhatsApp pembeli (opsional)" type="tel" {...bind("whatsappNumber")} />
          <Input label="No. lead (opsional)" type="number" min={1} hint="Status lead otomatis jadi pelanggan" {...bind("inquiryId")} />
          <Input label="Diskon (Rp)" name="discount" type="number" min={0} inputMode="numeric" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          <Textarea label="Catatan (opsional)" rows={2} {...bind("note")} />
        </section>
        <section className="grain rounded-[1.75rem] bg-deep-forest p-6 text-ivory">
          <p className="flex justify-between text-sm text-ivory/70"><span>Subtotal</span><span className="tabular-nums">{formatIDR(subtotal)}</span></p>
          <p className="mt-2 flex items-baseline justify-between"><span>Total</span><span className="font-display text-3xl font-semibold tabular-nums">{formatIDR(subtotal - (Number(discount) || 0))}</span></p>
          {state.error && <p role="alert" className="mt-4 rounded-2xl bg-blush-soft px-4 py-3 text-sm text-error">{state.error}</p>}
          <Button icon="check" type="submit" variant="blush" loading={pending} className="mt-5 w-full">Simpan penjualan</Button>
          <p className="mt-3 text-xs text-ivory/60">Stok berkurang dan pemasukan tercatat otomatis.</p>
        </section>
      </div>
    </form>
  );
}
