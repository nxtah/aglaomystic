"use client";

import { useEffect, useRef } from "react";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmIcon?: IconName;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ open, title, description, confirmLabel = "Hapus", confirmIcon, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onCancel} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[1.75rem] bg-white p-6 text-left backdrop:bg-deep-forest/50">
      {confirmIcon && <span aria-hidden className="mb-4 grid size-12 place-items-center rounded-full bg-error/10 text-error"><Icon name={confirmIcon} className="size-5" /></span>}
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-muted">{description}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="button" icon={confirmIcon} onClick={onConfirm} variant="danger">{confirmLabel}</Button>
      </div>
    </dialog>
  );
}
