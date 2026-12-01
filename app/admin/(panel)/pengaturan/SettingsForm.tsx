"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import type { Settings } from "@/lib/settings-keys";
import { saveSettings, type SettingsState } from "./actions";

export function SettingsForm({ initial: s }: { initial: Settings }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="max-w-xl space-y-5">
      {state.error && <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{state.error}</p>}
      <Input label="Nama brand" name="brandName" defaultValue={s.brandName || "Aglaomystic"} required error={fe.brandName} />
      <Input label="Nomor WhatsApp bisnis" name="whatsappNumber" defaultValue={s.whatsappNumber} hint="Tujuan tombol WhatsApp. Kosong = tombol tidak muncul." error={fe.whatsappNumber} />
      <Input label="Email kontak" name="contactEmail" type="email" defaultValue={s.contactEmail} error={fe.contactEmail} />
      <Input label="Instagram (URL)" name="instagramUrl" defaultValue={s.instagramUrl} hint="https://instagram.com/..." error={fe.instagramUrl} />
      <Textarea label="Area layanan" name="serviceAreaText" rows={2} defaultValue={s.serviceAreaText} error={fe.serviceAreaText} />
      <Input label="Pengumuman (bar atas situs)" name="announcement" defaultValue={s.announcement} hint="Kosong = bar disembunyikan" error={fe.announcement} />
      <div className="flex items-center gap-3">
        <Button icon="check" type="submit" loading={pending}>Simpan pengaturan</Button>
        {state.saved && <span role="status" className="text-sm text-success">Tersimpan</span>}
      </div>
    </form>
  );
}
