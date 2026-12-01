"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { saveLead, type LeadState } from "./actions";
import { SOURCES, STATUS_LABEL, TYPE_LABEL } from "./labels";

export type LeadValues = { customerName: string; whatsappNumber: string; email: string; inquiryType: string; productId: string; message: string; serviceArea: string; address: string; status: string; adminNotes: string; source: string };

export function ManualLeadForm({ id, submissionKey, initial, products }: { id: number | null; submissionKey: string; initial: LeadValues; products: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<LeadState, FormData>(saveLead.bind(null, id), {});
  const [f, setF] = useState(initial);
  const bind = (k: keyof LeadValues) => ({ name: k, value: f[k], error: state.fieldErrors?.[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });
  const opts = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => <option key={k} value={k}>{v}</option>);
  const box = "space-y-5 rounded-[1.75rem] bg-white/80 p-5 ring-1 ring-deep-forest/[0.07] sm:p-6";
  return (
    <form action={action} className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
      <input type="hidden" name="submissionKey" value={submissionKey} />
      <section className={box}>
        <h2 className="text-2xl">Data calon pembeli</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Nama" required {...bind("customerName")} />
          <Input label="WhatsApp" type="tel" required placeholder="0812..." {...bind("whatsappNumber")} />
          <Input label="Email (opsional)" type="email" {...bind("email")} />
          {id === null && <Select label="Datang dari" {...bind("source")}>{opts(SOURCES)}</Select>}
          <Select label="Jenis permintaan" {...bind("inquiryType")}>{opts(TYPE_LABEL)}</Select>
          <Select label="Produk diminati" {...bind("productId")}><option value="">Belum ada</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
        </div>
        <Textarea label="Pesan atau kebutuhan (opsional)" {...bind("message")} />
        {f.inquiryType === "service" && <div className="grid gap-5 sm:grid-cols-2"><Input label="Area layanan" {...bind("serviceArea")} /><Input label="Alamat" {...bind("address")} /></div>}
      </section>
      <div className="space-y-5">
        <section className={box}><h2 className="text-2xl">Tindak lanjut</h2><Select label="Status" {...bind("status")}>{opts(STATUS_LABEL)}</Select><Textarea label="Catatan privat" {...bind("adminNotes")} /></section>
        {state.error && <p role="alert" className="rounded-2xl bg-error/10 px-4 py-3 text-sm text-error">{state.error}</p>}
        <Button type="submit" icon="check" loading={pending} className="w-full">{id ? "Simpan perubahan" : "Simpan lead"}</Button>
      </div>
    </form>
  );
}
