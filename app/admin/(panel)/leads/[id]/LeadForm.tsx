"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Select, Textarea } from "@/components/ui/Field";
import { updateLead, type LeadState } from "../actions";
import { STATUS_LABEL } from "../labels";

export function LeadForm({ id, status, notes }: { id: number; status: string; notes: string }) {
  const [state, action, pending] = useActionState<LeadState, FormData>(updateLead.bind(null, id), {});
  return (
    <form action={action} className="max-w-xl space-y-4">
      <Select label="Status" name="status" defaultValue={status}>{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
      <Textarea label="Catatan privat" name="adminNotes" defaultValue={notes} rows={5} />
      <div className="flex items-center gap-3">
        <Button icon="check" type="submit" loading={pending}>Simpan</Button>
        {state.saved && <span role="status" className="text-sm text-success">Tersimpan</span>}
        {state.error && <span role="alert" className="text-sm text-error">{state.error}</span>}
      </div>
    </form>
  );
}
