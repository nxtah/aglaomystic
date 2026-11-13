"use client";

import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

/** Tombol hapus dengan konfirmasi. Bungkus di dalam <form action={serverAction}>. */
export function DeleteButton({ title, description, label = "Hapus" }: { title: string; description: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-error underline">{label}</button>
      <button ref={btn} type="submit" hidden />
      <ConfirmDialog open={open} title={title} description={description} confirmLabel={label} onCancel={() => setOpen(false)} onConfirm={() => { setOpen(false); btn.current?.click(); }} />
    </>
  );
}
