"use client";

import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon, type IconName } from "@/components/ui/Icon";

/** Tombol hapus dengan konfirmasi. Bungkus di dalam <form action={serverAction}>. `compact` = ikon saja. */
export function DeleteButton({ title, description, label = "Hapus", icon = "trash", compact }: { title: string; description: string; label?: string; icon?: IconName; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={compact ? label : undefined} title={compact ? label : undefined} className={`inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold text-error ring-1 ring-inset ring-error/25 transition-colors hover:bg-error/10 ${compact ? "size-11" : "min-h-11 px-4"}`}><Icon name={icon} />{!compact && label}</button>
      <button ref={btn} type="submit" hidden />
      <ConfirmDialog open={open} title={title} description={description} confirmLabel={label} confirmIcon={icon} onCancel={() => setOpen(false)} onConfirm={() => { setOpen(false); btn.current?.click(); }} />
    </>
  );
}
