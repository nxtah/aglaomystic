"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { saveTestimonial, type FormState } from "./actions";

export function TestimonialForm({ id, initial: i }: { id: number | null; initial: { displayName: string; content: string; consentConfirmed: boolean; status: string } }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveTestimonial.bind(null, id), {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="max-w-xl space-y-5">
      {state.error && <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{state.error}</p>}
      <Input label="Nama tampil" name="displayName" defaultValue={i.displayName} required error={fe.displayName} />
      <Textarea label="Isi testimoni" name="content" defaultValue={i.content} required error={fe.content} />
      <div>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consentConfirmed" defaultChecked={i.consentConfirmed} className="mt-1 size-4" />Pelanggan sudah menyetujui testimoni dan nama ini ditampilkan</label>
        {fe.consentConfirmed && <p role="alert" className="mt-1 text-xs text-error">{fe.consentConfirmed}</p>}
      </div>
      <Select label="Status" name="status" defaultValue={i.status}><option value="pending">Menunggu</option><option value="published">Terbit</option><option value="hidden">Disembunyikan</option></Select>
      <Button icon="check" type="submit" loading={pending}>Simpan testimoni</Button>
    </form>
  );
}
