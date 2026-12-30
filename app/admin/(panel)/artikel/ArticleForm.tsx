"use client";

import { useActionState } from "react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { saveArticle, uploadArticleImage, type FormState } from "./actions";

export type ArticleInitial = {
  title: string; slug: string; excerpt: string; content: string; status: string; seoTitle: string; seoDescription: string;
  categoryId: number | ""; layout: string; isFeatured: boolean; sortOrder: number; publishedAt: string; coverImageUrl: string | null;
  hasPdf?: boolean;
};

export function ArticleForm({ id, initial: i, categories }: { id: number | null; initial: ArticleInitial; categories: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveArticle.bind(null, id), {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-10 xl:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-5">
        {state.error && <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{state.error}</p>}
        <Input label="Judul" name="title" defaultValue={i.title} required error={fe.title} />
        <Textarea label="Ringkasan" name="excerpt" rows={2} defaultValue={i.excerpt} hint="Opsional. Kosong = paragraf pertama artikel." error={fe.excerpt} />
        <RichTextEditor name="content" initialHtml={i.content} uploadImage={uploadArticleImage} />
        {fe.content && <p role="alert" className="text-xs text-error">{fe.content}</p>}
        <fieldset className="space-y-4 rounded-xl border border-line bg-white p-5">
          <legend className="px-1 font-serif text-xl">SEO</legend>
          <Input label="Slug URL" name="slug" defaultValue={i.slug} hint="Kosongkan untuk dibuat dari judul. Contoh: /artikel/cara-merawat-aglaonema" error={fe.slug} />
          <Input label="Judul SEO" name="seoTitle" defaultValue={i.seoTitle} maxLength={120} hint="Kosong = judul artikel" error={fe.seoTitle} />
          <Textarea label="Meta description" name="seoDescription" rows={2} defaultValue={i.seoDescription} maxLength={200} hint="Maks 200 karakter. Kosong = ringkasan." error={fe.seoDescription} />
        </fieldset>
      </div>

      <aside className="space-y-5">
        <div className="space-y-4 rounded-xl border border-line bg-white p-5">
          <Select label="Status" name="status" defaultValue={i.status}><option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option></Select>
          <Input label="Tanggal publikasi (WIB)" name="publishedAt" type="datetime-local" defaultValue={i.publishedAt} hint="Tanggal masa depan = terjadwal" error={fe.publishedAt} />
          <div className="flex flex-col gap-2">
            <Button icon="check" type="submit" loading={pending}>Simpan</Button>
            <Button icon="check" type="submit" name="_next" value="preview" variant="secondary" disabled={pending}>Simpan &amp; pratinjau</Button>
          </div>
        </div>
        <div className="space-y-4 rounded-xl border border-line bg-white p-5">
          <Select label="Kategori" name="categoryId" defaultValue={i.categoryId}><option value="">Tanpa kategori</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          <Select label="Tata letak" name="layout" defaultValue={i.layout} hint="Langkah: subjudul jadi daftar bernomor. Nilai: subjudul jadi kolom.">
            <option value="standard">Standar</option><option value="steps">Langkah bernomor</option><option value="values">Nilai / poin berkolom</option>
          </Select>
          <Input label="Urutan" name="sortOrder" type="number" min={0} defaultValue={i.sortOrder} hint="Angka kecil tampil lebih dulu" error={fe.sortOrder} />
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="isFeatured" defaultChecked={i.isFeatured} className="mt-0.5 size-4" />Jadikan artikel unggulan (menggantikan unggulan sebelumnya)</label>
        </div>
        <div className="space-y-3 rounded-xl border border-line bg-white p-5">
          {i.coverImageUrl && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.coverImageUrl} alt="Cover saat ini" className="aspect-[16/9] w-full rounded-sm object-cover" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removeCover" className="size-4" />Hapus cover</label>
            </>
          )}
          <Input label={i.coverImageUrl ? "Ganti cover" : "Cover image"} name="cover" type="file" accept="image/jpeg,image/png,image/webp" hint="Rasio 16:9 disarankan. Maks 5 MB." error={fe.cover} />
        </div>
        <div className="space-y-3 rounded-xl border border-line bg-white p-5">
          <Input label={i.hasPdf ? "Ganti PDF" : "Lampiran PDF"} name="pdf" type="file" accept=".pdf,application/pdf" hint="Opsional. Maks 5 MB. Tersedia untuk diunduh setelah artikel terbit." error={fe.pdf} />
          {i.hasPdf && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removePdf" className="size-4" />Hapus PDF saat ini</label>}
        </div>
      </aside>
    </form>
  );
}
