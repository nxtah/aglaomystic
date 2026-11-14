"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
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
  const [type, setType] = useState<Props["defaultType"]>(defaultType);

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
      <div role="status" className="relative overflow-hidden rounded-[1.75rem] bg-deep-forest p-8 text-ivory sm:p-10">
        <AglaoLeaf aria-hidden variant="red" seed={18} className="pointer-events-none absolute -bottom-16 -right-8 h-64 w-auto rotate-[-22deg] opacity-80" />
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-blush text-deep-forest">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4.5 4.5L19 7" /></svg>
        </span>
        <h2 className="relative mt-5 text-4xl text-ivory">Permintaan tersimpan</h2>
        {state.whatsappUrl ? (
          <>
            <p className="relative mt-3 max-w-[44ch] text-ivory/75">Lanjutkan percakapan di WhatsApp. Jika WhatsApp tidak terbuka otomatis, gunakan tombol di bawah. Pesan baru terkirim setelah Anda menekan kirim di WhatsApp.</p>
            <Button href={state.whatsappUrl} variant="blush" className="relative mt-7" onClick={() => void trackWhatsAppClick(state.inquiryId, "form_success_link")}>
              <WaIcon /> Lanjutkan ke WhatsApp
            </Button>
          </>
        ) : (
          <p className="relative mt-3 max-w-[44ch] text-ivory/75">Nomor WhatsApp bisnis belum dikonfigurasi, jadi Anda belum bisa diarahkan ke WhatsApp. Data Anda sudah tersimpan.</p>
        )}
      </div>
    );
  }

  const types = [
    { v: "product", label: "Tanya produk", note: "Harga & stok", leaf: "red" },
    { v: "consultation", label: "Konsultasi", note: "Pilih & rawat tanaman", leaf: "silver" },
    { v: "service", label: "Layanan offline", note: "Jabodetabek", leaf: "emerald" },
    { v: "general", label: "Lainnya", note: "Pertanyaan umum", leaf: "lipstick" },
  ] as const;

  return (
    <form action={action} noValidate className="space-y-9" aria-busy={pending}>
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

      {state.status === "error" && <p role="alert" className="rounded-2xl bg-error/10 px-4 py-3 text-sm text-error">{state.message}</p>}

      {product && (
        <div className="flex items-center gap-4 rounded-[1.5rem] bg-soft-sage p-3 pr-5">
          <span aria-hidden className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-deep-forest">
            <AglaoLeaf variant="red" seed={product.slug.length} className="h-14 w-auto translate-y-2 rotate-12" />
          </span>
          <p className="min-w-0 text-sm text-muted">Kamu bertanya tentang<span className="block truncate font-display text-xl font-semibold text-deep-forest">{product.name}</span></p>
        </div>
      )}

      <fieldset>
        <legend className="font-display text-2xl font-semibold tracking-[-0.03em] text-deep-forest">Apa yang kamu butuhkan?</legend>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {types.map((t, i) => (
            <label key={t.v} className="group relative flex min-h-24 cursor-pointer flex-col justify-end overflow-hidden rounded-[1.25rem] bg-ivory p-4 ring-1 ring-deep-forest/10 transition-all duration-300 has-[:checked]:bg-deep-forest has-[:checked]:text-ivory has-[:checked]:ring-deep-forest has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blush hover:ring-deep-forest/30">
              <input type="radio" name="inquiryType" value={t.v} checked={type === t.v} onChange={() => setType(t.v)} className="sr-only" />
              <AglaoLeaf aria-hidden variant={t.leaf} seed={i * 4 + 2} className="pointer-events-none absolute -right-2 -top-10 h-28 w-auto rotate-[160deg] opacity-40 transition-all duration-500 ease-(--ease-leaf) group-has-[:checked]:rotate-[130deg] group-has-[:checked]:opacity-100" />
              <span className="relative font-semibold">{t.label}</span>
              <span className="relative text-xs opacity-70">{t.note}</span>
            </label>
          ))}
        </div>
        {fe.inquiryType && <p role="alert" className="mt-2 text-xs text-error">{fe.inquiryType}</p>}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-4 font-display text-2xl font-semibold tracking-[-0.03em] text-deep-forest">Data kamu</legend>
        <Input label="Nama" name="customerName" autoComplete="name" required error={fe.customerName} />
        <Input label="Nomor WhatsApp" name="whatsappNumber" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812xxxxxxx" required hint="Kami membalas lewat nomor ini." error={fe.whatsappNumber} />
        <Input label="Email (opsional)" name="email" type="email" autoComplete="email" error={fe.email} />
      </fieldset>

      {/* Alamat hanya diminta untuk layanan offline: form lebih pendek untuk yang lain. */}
      <div className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-(--ease-leaf) ${type === "service" ? "grid-rows-[1fr] opacity-100" : "!mt-0 grid-rows-[0fr] opacity-0"}`} inert={type !== "service"}>
        <div role="group" aria-labelledby="loc-title" className="min-h-0 space-y-4 overflow-hidden">
          <p id="loc-title" className="font-display text-2xl font-semibold tracking-[-0.03em] text-deep-forest">Lokasi layanan</p>
          <Input label="Area" name="serviceArea" hint="Contoh: Bekasi, Depok" error={fe.serviceArea} />
          <Textarea label="Alamat" name="address" rows={2} maxLength={500} error={fe.address} />
        </div>
      </div>

      <Textarea label="Pesan (opsional)" name="message" maxLength={1000} placeholder="Ceritakan kondisi ruangan atau tanaman yang kamu cari…" error={fe.message} />

      <div>
        <label className="group flex cursor-pointer items-start gap-3 rounded-[1.25rem] bg-ivory p-4 text-sm ring-1 ring-deep-forest/10 has-[:checked]:ring-sage">
          <input type="checkbox" name="privacyConsent" className="peer sr-only" aria-invalid={!!fe.privacyConsent} />
          <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md ring-1 ring-deep-forest/30 transition-colors peer-checked:bg-deep-forest peer-checked:ring-deep-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blush [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100">
            <svg viewBox="0 0 24 24" className="size-3.5 text-ivory" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4.5 4.5L19 7" /></svg>
          </span>
          <span>Saya menyetujui <a href="/privasi" className="underline decoration-blush decoration-2 underline-offset-4" target="_blank">kebijakan privasi</a> dan data saya disimpan untuk menindaklanjuti permintaan ini.</span>
        </label>
        {fe.privacyConsent && <p role="alert" className="mt-2 text-xs text-error">{fe.privacyConsent}</p>}
      </div>

      <Button type="submit" variant="blush" loading={pending} className="min-h-14 w-full text-base">
        {!pending && <WaIcon />}{pending ? "Menyimpan…" : "Kirim dan lanjut ke WhatsApp"}
      </Button>
    </form>
  );
}

function WaIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
    </svg>
  );
}
