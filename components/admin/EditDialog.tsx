"use client";

import { useRef } from "react";
import { Icon } from "@/components/ui/Icon";

/** Tombol pensil yang membuka formulir. Formulir menutup dialog sendiri setelah berhasil. */
export function EditDialog({ title, children }: { title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} aria-label="Ubah" title="Ubah" className="grid size-11 place-items-center rounded-full text-deep-forest ring-1 ring-inset ring-deep-forest/20 hover:bg-soft-sage"><Icon name="edit" /></button>
      <dialog ref={ref} className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-[1.75rem] bg-white p-6 text-left backdrop:bg-deep-forest/50">
        <div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-2xl">{title}</h2><button type="button" onClick={() => ref.current?.close()} aria-label="Tutup" className="grid size-11 place-items-center rounded-full hover:bg-soft-sage"><Icon name="close" /></button></div>
        {children}
      </dialog>
    </>
  );
}
