"use client";

import { Thumb } from "@/components/admin/Thumb";
import { useActionState, useEffect, useRef, useState } from "react";
import { FormStatus } from "@/components/admin/FormStatus";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { addMovement, saveOpname, saveStockConfig, saveSupplier, type StokState } from "./actions";

type Sup = { id: number; name: string };
const moves = [["purchase", "Beli masuk", "+"], ["propagation", "Anakan", "+"], ["return", "Retur", "+"], ["dead", "Mati / rusak", "−"], ["adjustment", "Koreksi", "±"]] as const;

export function MovementForm({ productId, suppliers, supplierId }: { productId: number; suppliers: Sup[]; supplierId: number | null }) {
  const [state, action, pending] = useActionState<StokState, FormData>(addMovement.bind(null, productId), {});
  const [type, setType] = useState<string>("purchase");
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-4">
      <input type="hidden" name="type" value={type} />
      <div role="group" aria-label="Jenis mutasi" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {moves.map(([v, l, s]) => (
          <button key={v} type="button" aria-pressed={type === v} onClick={() => setType(v)} className={`flex min-h-12 items-center justify-between rounded-2xl px-4 text-sm ring-1 ${type === v ? "bg-deep-forest text-ivory ring-deep-forest" : "bg-ivory ring-deep-forest/10 hover:bg-soft-sage"}`}>{l}<span aria-hidden className="font-display text-lg">{s}</span></button>
        ))}
      </div>
      {type === "adjustment" && <Select label="Arah koreksi" name="direction" defaultValue="out"><option value="out">Kurangi stok</option><option value="in">Tambah stok</option></Select>}
      <Input label="Jumlah" name="quantity" type="number" min={1} inputMode="numeric" required />
      {type === "purchase" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Modal per unit (Rp)" name="unitCost" type="number" min={0} inputMode="numeric" hint="Harga modal dihitung rata-rata otomatis" />
          <Select label="Supplier" name="supplierId" defaultValue={supplierId ?? ""}><option value="">Tidak dipilih</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
        </div>
      )}
      <Input label={type === "adjustment" ? "Alasan koreksi" : "Catatan (opsional)"} name="note" required={type === "adjustment"} maxLength={300} />
      <div className="flex flex-wrap items-center gap-3"><Button icon="plus" type="submit" loading={pending}>Catat mutasi</Button><FormStatus state={state} /></div>
    </form>
  );
}

export function ConfigForm({ productId, suppliers, initial }: { productId: number; suppliers: Sup[]; initial: { minStock: number; leadTimeDays: number; stockLocation: string; supplierId: number | null } }) {
  const [state, action, pending] = useActionState<StokState, FormData>(saveStockConfig.bind(null, productId), {});
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Stok minimum" name="minStock" type="number" min={0} defaultValue={initial.minStock} required hint="Peringatan bila stok sampai angka ini" />
        <Input label="Lama kiriman (hari)" name="leadTimeDays" type="number" min={0} defaultValue={initial.leadTimeDays} required hint="Dipakai menghitung saran restock" />
        <Input label="Lokasi / rak" name="stockLocation" defaultValue={initial.stockLocation} />
        <Select label="Supplier utama" name="supplierId" defaultValue={initial.supplierId ?? ""}><option value="">Tidak dipilih</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
      </div>
      <div className="flex flex-wrap items-center gap-3"><Button icon="check" type="submit" variant="secondary" loading={pending}>Simpan pengaturan</Button><FormStatus state={state} /></div>
    </form>
  );
}

export function OpnameForm({ rows }: { rows: { id: number; name: string; sku: string | null; location: string | null; stock: number | null; image: string | null }[] }) {
  const [state, action, pending] = useActionState<StokState, FormData>(saveOpname, {});
  const [counts, setCounts] = useState<Record<number, string>>({});
  const [q, setQ] = useState("");
  const [seen, setSeen] = useState(state);
  if (seen !== state) { setSeen(state); if (state.ok) setCounts({}); }
  const filled = Object.values(counts).filter((v) => v !== "").length;
  return (
    <form action={action}>
      <Input label="Cari di daftar" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nama, SKU, atau lokasi" />
      <ul className="mt-4 divide-y divide-deep-forest/10 rounded-[1.75rem] bg-white/80 px-4 ring-1 ring-deep-forest/[0.07]">
        {rows.map((r) => {
          const c = counts[r.id] ?? "";
          const diff = c === "" ? null : Number(c) - (r.stock ?? 0);
          const show = `${r.name} ${r.sku ?? ""} ${r.location ?? ""}`.toLowerCase().includes(q.toLowerCase());
          return (
            <li key={r.id} className={show ? "flex flex-wrap items-center gap-x-4 gap-y-2 py-3" : "hidden"}>
              <Thumb src={r.image} seed={r.id} /><div className="min-w-32 flex-1"><p className="font-semibold text-deep-forest">{r.name}</p><p className="text-xs text-muted">{[r.sku, r.location].filter(Boolean).join(", ") || "Tanpa SKU/lokasi"}</p></div>
              <p className="w-24 text-sm text-muted">Sistem: <b className="tabular-nums text-deep-forest">{r.stock ?? "–"}</b></p>
              <input type="hidden" name={`s_${r.id}`} value={r.stock ?? ""} />
              <input name={`c_${r.id}`} type="number" min={0} inputMode="numeric" aria-label={`Hasil hitung ${r.name}`} placeholder="Hitung" value={c} onChange={(e) => setCounts({ ...counts, [r.id]: e.target.value })} className="min-h-11 w-24 rounded-2xl bg-ivory px-3 text-base tabular-nums ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage" />
              <span className={`w-14 text-right text-sm font-semibold tabular-nums ${diff == null || diff === 0 ? "text-muted" : diff < 0 ? "text-error" : "text-success"}`}>{diff == null ? "" : diff > 0 ? `+${diff}` : diff === 0 ? "Cocok" : diff}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 max-w-xl"><Input label="Catatan opname (opsional)" name="note" maxLength={300} /></div>
      <div className="mt-4 flex flex-wrap items-center gap-3"><Button icon="check" type="submit" loading={pending} disabled={filled === 0}>Simpan opname ({filled})</Button><FormStatus state={state} /></div>
    </form>
  );
}

export function SupplierForm({ initial }: { initial?: { id: number; name: string; phone: string | null; notes: string | null } }) {
  const [state, action, pending] = useActionState<StokState, FormData>(saveSupplier.bind(null, initial?.id ?? null), {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok && !initial) ref.current?.reset(); }, [state, initial]);
  return (
    <form ref={ref} action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2"><Input label="Nama supplier" name="name" defaultValue={initial?.name} required /><Input label="Telepon / WhatsApp" name="phone" defaultValue={initial?.phone ?? ""} /></div>
      <Textarea label="Catatan" name="notes" rows={2} defaultValue={initial?.notes ?? ""} />
      <div className="flex flex-wrap items-center gap-3"><Button icon="check" type="submit" variant={initial ? "secondary" : "primary"} loading={pending}>{initial ? "Simpan" : "Tambah supplier"}</Button><FormStatus state={state} /></div>
    </form>
  );
}
