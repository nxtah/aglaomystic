"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { saveProduct, type FormState } from "./actions";

export type ProductInitial = {
  name: string; slug: string; sku: string; categoryId: number | ""; shortDescription: string; description: string;
  careNotes: string; sellingPrice: number | ""; costPrice: number | ""; stockQuantity: number | "";
  availability: string; status: string;
};

type Props = {
  id: number | null;
  initial: ProductInitial;
  categories: { id: number; name: string }[];
  images: { id: number; imageUrl: string; altText: string }[];
};

export function ProductForm({ id, initial: i, categories, images }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct.bind(null, id), {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} encType="multipart/form-data" className="max-w-3xl space-y-10">
      {state.error && <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{state.error}</p>}

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-3 font-serif text-2xl">Informasi dasar</legend>
        <Input label="Nama produk" name="name" defaultValue={i.name} required error={fe.name} />
        <Input label="Slug" name="slug" defaultValue={i.slug} hint="Kosongkan untuk dibuat dari nama" error={fe.slug} />
        <Input label="SKU" name="sku" defaultValue={i.sku} error={fe.sku} />
        <Select label="Kategori" name="categoryId" defaultValue={i.categoryId} required error={fe.categoryId}>
          <option value="">Pilih kategori</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <div className="sm:col-span-2"><Input label="Deskripsi singkat" name="shortDescription" defaultValue={i.shortDescription} error={fe.shortDescription} /></div>
        <div className="sm:col-span-2"><Textarea label="Deskripsi lengkap" name="description" rows={6} defaultValue={i.description} error={fe.description} /></div>
        <div className="sm:col-span-2"><Textarea label="Catatan perawatan" name="careNotes" defaultValue={i.careNotes} hint="Satu poin per baris. Pastikan sudah ditinjau sebelum diterbitkan." error={fe.careNotes} /></div>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-3">
        <legend className="mb-3 font-serif text-2xl">Harga dan stok</legend>
        <Input label="Harga jual (Rp)" name="sellingPrice" type="number" min={0} defaultValue={i.sellingPrice} hint="Kosong = tampil &quot;Tanya harga&quot;" error={fe.sellingPrice} />
        <Input label="Harga modal (Rp)" name="costPrice" type="number" min={0} defaultValue={i.costPrice} hint="Privat, tidak tampil di situs" error={fe.costPrice} />
        {id === null
          ? <Input label="Stok awal" name="stockQuantity" type="number" min={0} hint="Opsional. Setelah ini diubah lewat menu Stok" error={fe.stockQuantity} />
          : <p className="self-center text-sm text-muted">Stok: <b className="text-deep-forest">{i.stockQuantity === "" ? "belum dilacak" : i.stockQuantity}</b><br /><a href={`/admin/stok/${id}`} className="font-semibold text-deep-forest underline">Kelola stok</a></p>}
        <Select label="Ketersediaan" name="availability" defaultValue={i.availability}>
          <option value="available">Tersedia</option><option value="out_of_stock">Stok habis</option><option value="preorder">Pre-order</option>
        </Select>
        <Select label="Status" name="status" defaultValue={i.status}>
          <option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option>
        </Select>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 font-serif text-2xl">Foto</legend>
        {images.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2">
            {images.map((img) => (
              <li key={img.id} className="flex gap-3 rounded-xl border border-line bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.imageUrl} alt={img.altText} width={80} height={100} className="h-24 w-20 rounded-sm object-cover" />
                <div className="flex-1 space-y-2">
                  <Input label="Teks alternatif" name={`alt_${img.id}`} defaultValue={img.altText} />
                </div>
              </li>
            ))}
          </ul>
        )}
        <Input label="Tambah foto" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple hint="JPG, PNG, atau WebP. Maks 5 MB per file." error={fe.images} />
        <Input label="Teks alternatif foto baru" name="newAlt" hint="Kosongkan untuk memakai nama produk" />
      </fieldset>

      <Button type="submit" loading={pending}>Simpan produk</Button>
    </form>
  );
}
