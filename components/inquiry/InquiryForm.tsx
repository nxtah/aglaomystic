"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { submitInquiry, trackWhatsAppClick } from "@/lib/inquiry/actions";
import type { InquiryState } from "@/lib/inquiry/schema";

type Props = {
  submissionKey: string;
  defaultType: "product" | "consultation" | "service" | "general";
  product?: { slug: string; name: string };
  sourcePath: string;
  utm: { utmSource?: string; utmMedium?: string; utmCampaign?: string };
};

const initial: InquiryState = { status: "idle" };

export function InquiryForm({ submissionKey, defaultType, product, sourcePath, utm }: Props) {
  const [state, action, pending] = useActionState(submitInquiry, initial);
  const opened = useRef(false);
  const fe = state.status === "error" ? (state.fieldErrors ?? {}) : {};

  // Buka WhatsApp otomatis sekali setelah data tersimpan. Bisa diblokir browser: tautan manual selalu tampil.
  useEffect(() => {
    if (state.status === "success" && state.whatsappUrl && state.inquiryId > 0 && !opened.current) {
      opened.current = true;
      void trackWhatsAppClick(state.inquiryId, "auto_open");
      window.open(state.whatsappUrl, "_blank", "noopener");
    }
  }, [state]);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-2xl border border-line bg-white p-8">
        <h2 className="text-3xl">Permintaan tersimpan</h2>
        {state.whatsappUrl ? (
          <>
            <p className="mt-2 text-sm text-muted">Lanjutkan percakapan di WhatsApp. Jika WhatsApp tidak terbuka otomatis, gunakan tombol di bawah. Pesan baru terkirim setelah Anda menekan kirim di WhatsApp.</p>
            <Button
              href={state.whatsappUrl}
              className="mt-6"
              onClick={() => void trackWhatsAppClick(state.inquiryId, "form_success_link")}
            >
              Lanjutkan ke WhatsApp
            </Button>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted">Nomor WhatsApp bisnis belum dikonfigurasi, jadi Anda belum bisa diarahkan ke WhatsApp. Data Anda sudah tersimpan.</p>
        )}
      </div>
    );
  }

  return (
    <form action={action} noValidate className="space-y-5" aria-busy={pending}>
      <input type="hidden" name="submissionKey" value={submissionKey} />
      <input type="hidden" name="sourcePath" value={sourcePath} />
      <input type="hidden" name="productSlug" value={product?.slug ?? ""} />
      <input type="hidden" name="utmSource" value={utm.utmSource ?? ""} />
      <input type="hidden" name="utmMedium" value={utm.utmMedium ?? ""} />
      <input type="hidden" name="utmCampaign" value={utm.utmCampaign ?? ""} />
      {/* Honeypot: disembunyikan dari pengguna dan pembaca layar */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {state.status === "error" && <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{state.message}</p>}
      {product && <p className="text-sm">Produk: <strong>{product.name}</strong></p>}

      <Select label="Jenis permintaan" name="inquiryType" defaultValue={defaultType} error={fe.inquiryType}>
        <option value="product">Tanya produk</option>
        <option value="consultation">Konsultasi</option>
        <option value="service">Layanan offline (Jabodetabek)</option>
        <option value="general">Lainnya</option>
      </Select>
      <Input label="Nama" name="customerName" autoComplete="name" required error={fe.customerName} />
      <Input label="Nomor WhatsApp" name="whatsappNumber" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812xxxxxxx" required error={fe.whatsappNumber} />
      <Input label="Email (opsional)" name="email" type="email" autoComplete="email" error={fe.email} />
      <Textarea label="Pesan (opsional)" name="message" maxLength={1000} error={fe.message} />
      <Input label="Area (untuk layanan offline)" name="serviceArea" hint="Contoh: Bekasi, Depok" error={fe.serviceArea} />
      <Textarea label="Alamat (untuk layanan offline)" name="address" rows={2} maxLength={500} error={fe.address} />

      <div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="privacyConsent" className="mt-1 size-4" aria-invalid={!!fe.privacyConsent} />
          <span>Saya menyetujui <a href="/privasi" className="underline" target="_blank">kebijakan privasi</a> dan data saya disimpan untuk menindaklanjuti permintaan ini.</span>
        </label>
        {fe.privacyConsent && <p role="alert" className="mt-1 text-xs text-error">{fe.privacyConsent}</p>}
      </div>
      <Button type="submit" loading={pending}>{pending ? "Menyimpan..." : "Kirim dan lanjut ke WhatsApp"}</Button>
    </form>
  );
}
