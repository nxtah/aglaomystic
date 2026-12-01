"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { saveCategory, type FormState } from "./actions";

type Initial = { name: string; slug: string; description: string; sortOrder: number; status: string };

export function CategoryForm({ id, initial }: { id: number | null; initial: Initial }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCategory.bind(null, id), {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="max-w-xl space-y-5">
      {state.error && <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{state.error}</p>}
      <Input label="Nama" name="name" defaultValue={initial.name} required error={fe.name} />
      <Input label="Slug" name="slug" defaultValue={initial.slug} hint="Kosongkan untuk dibuat dari nama" error={fe.slug} />
      <Textarea label="Deskripsi" name="description" defaultValue={initial.description} error={fe.description} />
      <Input label="Urutan tampil" name="sortOrder" type="number" min={0} defaultValue={initial.sortOrder} error={fe.sortOrder} />
      <Select label="Status" name="status" defaultValue={initial.status}>
        <option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option>
      </Select>
      <Button icon="check" type="submit" loading={pending}>Simpan kategori</Button>
    </form>
  );
}
