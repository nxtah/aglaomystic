"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { saveProduct, type FormState } from "./actions";
import { PhotoPicker } from "./PhotoPicker";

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
  const box = "space-y-5 rounded-[1.75rem] bg-white/80 p-5 ring-1 ring-deep-forest/[0.07] sm:p-6";
  return (
    <form
      action={action}
      className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]"
    >
      {state.error && <p role="alert" className="rounded-2xl bg-error/10 px-4 py-3 text-sm text-error lg:col-span-2">{state.error}</p>}
      <div className="space-y-5">
        <section className={box}>
          <h2 className="text-2xl">Informasi dasar</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2"><Input label="Nama produk" name="name" defaultValue={i.name} required error={fe.name} /></div>
            <Select label="Kategori" name="categoryId" defaultValue={i.categoryId} required error={fe.categoryId}>
              <option value="">Pilih kategori</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Input label="SKU" name="sku" defaultValue={i.sku} error={fe.sku} />
            <div className="sm:col-span-2"><Input label="Slug" name="slug" defaultValue={i.slug} hint="Kosongkan untuk dibuat dari nama" error={fe.slug} /></div>
          </div>
        </section>
        <section className={box}>
          <h2 className="text-2xl">Deskripsi</h2>
          <Input label="Deskripsi singkat" name="shortDescription" defaultValue={i.shortDescription} error={fe.shortDescription} />
          <Textarea label="Deskripsi lengkap" name="description" rows={6} defaultValue={i.description} error={fe.description} />
          <Textarea label="Catatan perawatan" name="careNotes" defaultValue={i.careNotes} hint="Satu poin per baris. Pastikan sudah ditinjau sebelum diterbitkan." error={fe.careNotes} />
        </section>
      </div>
      <div className="space-y-5">
        <section className={box}>
          <h2 className="text-2xl">Tambah foto</h2>
          <PhotoPicker error={fe.images} />
          <Input label="Teks alternatif foto baru" name="newAlt" hint="Kosongkan untuk memakai nama produk" />
          {images.map((img, n) => <Input key={img.id} label={`Teks alternatif foto ${n + 1}`} name={`alt_${img.id}`} defaultValue={img.altText} />)}
        </section>
        <section className={box}>
          <h2 className="text-2xl">Harga dan stok</h2>
          <Input label="Harga jual (Rp)" name="sellingPrice" type="number" min={0} inputMode="numeric" defaultValue={i.sellingPrice} hint="Kosong = tampil &quot;Tanya harga&quot;" error={fe.sellingPrice} />
          <Input label="Harga modal (Rp)" name="costPrice" type="number" min={0} inputMode="numeric" defaultValue={i.costPrice} hint="Privat, tidak tampil di situs" error={fe.costPrice} />
          {id === null
            ? <Input label="Stok awal" name="stockQuantity" type="number" min={0} inputMode="numeric" hint="Opsional. Setelah ini diubah lewat menu Stok" error={fe.stockQuantity} />
            : <Link href={`/admin/stok/${id}`} className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-soft-sage px-4 text-sm text-deep-forest"><span className="flex items-center gap-2 font-semibold"><Icon name="box" />Kelola stok</span><b>{i.stockQuantity === "" ? "belum dilacak" : i.stockQuantity}</b></Link>}
          <Select label="Ketersediaan" name="availability" defaultValue={i.availability}>
            <option value="available">Tersedia</option><option value="out_of_stock">Stok habis</option><option value="preorder">Pre-order</option>
          </Select>
          <Select label="Status" name="status" defaultValue={i.status}>
            <option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option>
          </Select>
        </section>
        <Button type="submit" icon="check" loading={pending} className="w-full">Simpan produk</Button>
      </div>
    </form>
  );
}
