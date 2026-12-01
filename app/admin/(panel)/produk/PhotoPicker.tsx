"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";

/** Pilih foto dengan pratinjau sebelum disimpan. */
export function PhotoPicker({ error }: { error?: string }) {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);
  return (
    <div>
      <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-deep-forest/20 bg-ivory p-5 text-center transition-colors focus-within:border-forest hover:bg-soft-sage">
        <Icon name="image" className="size-8 text-forest" />
        <span className="text-sm font-semibold text-deep-forest">Pilih foto</span>
        <span className="text-xs text-muted">JPG, PNG, atau WebP. Maks 5 MB per foto, total 12 MB</span>
        <input type="file" name="images" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => setUrls([...(e.target.files ?? [])].map((f) => URL.createObjectURL(f)))} />
      </label>
      {error && <p role="alert" className="mt-2 text-xs text-error">{error}</p>}
      {urls.length > 0 && <><p className="mt-3 text-xs text-muted">{urls.length} foto baru, tersimpan setelah produk disimpan</p><ul className="mt-2 grid grid-cols-3 gap-2">{urls.map((u) => (
        // eslint-disable-next-line @next/next/no-img-element
        <li key={u}><img src={u} alt="" className="aspect-[4/5] w-full rounded-2xl object-cover" /></li>
      ))}</ul></>}
    </div>
  );
}
