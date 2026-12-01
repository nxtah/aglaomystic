"use client";

import { Icon } from "@/components/ui/Icon";
import { useActionState } from "react";
import { saveArticleCategory, type CatState } from "../actions";

export function CategoryRow({ id, name = "", sortOrder = 0 }: { id: number | null; name?: string; sortOrder?: number }) {
  const [state, action, pending] = useActionState<CatState, FormData>(saveArticleCategory.bind(null, id), {});
  const ctl = "min-h-11 rounded-full bg-white px-4 py-2 ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage text-sm";
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`n-${id ?? "new"}`}>Nama kategori</label>
      <input id={`n-${id ?? "new"}`} name="name" defaultValue={name} required placeholder="Nama kategori" className={`${ctl} min-w-0 flex-1`} />
      <label className="sr-only" htmlFor={`o-${id ?? "new"}`}>Urutan</label>
      <input id={`o-${id ?? "new"}`} name="sortOrder" type="number" min={0} defaultValue={sortOrder} className={`${ctl} w-20`} />
      <button disabled={pending} className="inline-flex items-center gap-2 min-h-11 rounded-full border border-forest px-4 text-sm text-forest hover:bg-soft-sage disabled:opacity-50"><Icon name={id ? "check" : "plus"} />{id ? "Simpan" : "Tambah"}</button>
      {state.ok && <span role="status" className="text-xs text-success">Tersimpan</span>}
      {state.error && <span role="alert" className="text-xs text-error">{state.error}</span>}
    </form>
  );
}
