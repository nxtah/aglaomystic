"use server";

import { and, eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { slugify } from "@/lib/admin/slug";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { articleCategories, articles } from "@/lib/db/schema";
import { sanitizeArticleHtml } from "@/lib/html";
import { deleteArticlePdf, deleteImageFile, saveArticlePdf, saveImage } from "@/lib/storage";

const optInt = z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().positive().nullable());
const schema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(200),
  slug: z.string().trim().max(200).optional(),
  excerpt: z.string().trim().max(400).optional(),
  content: z.string().max(200_000),
  status: z.enum(["draft", "published", "archived"]),
  categoryId: optInt,
  layout: z.enum(["standard", "steps", "values"]),
  isFeatured: z.preprocess((v) => v === "on", z.boolean()),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  publishedAt: z.string().trim().refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v), "Tanggal tidak valid").optional(),
  removeCover: z.preprocess((v) => v === "on", z.boolean()),
  removePdf: z.preprocess((v) => v === "on", z.boolean()),
  seoTitle: z.string().trim().max(120).optional(),
  seoDescription: z.string().trim().max(200).optional(),
});
export type FormState = { error?: string; fieldErrors?: Record<string, string> };

export async function saveArticle(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Periksa isian.", fieldErrors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const d = p.data;
  const slug = slugify(d.slug || d.title);
  if (!slug) return { fieldErrors: { slug: "Slug tidak valid" } };
  const [dupe] = await db.select({ id: articles.id }).from(articles).where(eq(articles.slug, slug));
  if (dupe && dupe.id !== id) return { fieldErrors: { slug: "Slug sudah dipakai" } };
  const content = sanitizeArticleHtml(d.content);
  const [existing] = id ? await db.select({ publishedAt: articles.publishedAt, cover: articles.coverImageUrl, pdf: articles.pdfFile }).from(articles).where(eq(articles.id, id)) : [];
  if (id !== null && !existing) return { error: "Artikel tidak ditemukan." };
  const pdf = fd.get("pdf");
  const hasNewPdf = pdf instanceof File && pdf.name !== "";
  if (d.status === "published" && !content.replace(/<[^>]+>/g, "").trim() && !hasNewPdf && (!existing?.pdf || d.removePdf))
    return { fieldErrors: { content: "Isi artikel atau lampirkan PDF untuk menerbitkan." } };

  // Tanggal publikasi diinput dalam WIB. Kosong + terbit = sekarang.
  const chosen = d.publishedAt ? new Date(`${d.publishedAt}:00+07:00`) : null;
  const publishedAt = chosen ?? existing?.publishedAt ?? (d.status === "published" ? new Date() : null);

  let newCover: string | undefined;
  let newPdf: string | undefined;
  const cover = fd.get("cover");
  let savedId: number;
  try {
    if (hasNewPdf) {
      const r = await saveArticlePdf(pdf);
      if ("error" in r) return { fieldErrors: { pdf: r.error } };
      newPdf = r.filename;
    }
    if (cover instanceof File && cover.size > 0) {
      const r = await saveImage(cover, "articles");
      if ("error" in r) {
        if (newPdf) await deleteArticlePdf(newPdf);
        return { fieldErrors: { cover: r.error } };
      }
      newCover = r.url;
    }
    const values = {
      title: d.title, slug, excerpt: d.excerpt || null, content, status: d.status, isSeed: false,
      categoryId: d.categoryId, layout: d.layout, isFeatured: d.isFeatured, sortOrder: d.sortOrder,
      ...(!id || newCover || d.removeCover ? { coverImageUrl: newCover ?? null } : {}),
      ...(!id || newPdf || d.removePdf ? { pdfFile: newPdf ?? null } : {}),
      publishedAt, seoTitle: d.seoTitle || null, seoDescription: d.seoDescription || null,
    };
    savedId = await db.transaction(async (tx) => {
      const [saved] = id
        ? await tx.update(articles).set(values).where(eq(articles.id, id)).returning({ id: articles.id })
        : await tx.insert(articles).values(values).returning({ id: articles.id });
      if (!saved) throw new Error("Artikel tidak ditemukan.");
      // Hanya satu artikel unggulan.
      if (d.isFeatured) await tx.update(articles).set({ isFeatured: false }).where(and(eq(articles.isFeatured, true), ne(articles.id, saved.id)));
      return saved.id;
    });
  } catch (error) {
    if (newPdf) await deleteArticlePdf(newPdf);
    if (newCover) await deleteImageFile(newCover);
    console.error("Gagal menyimpan artikel", error);
    return { error: "Artikel gagal disimpan. Coba lagi." };
  }
  if (existing?.cover && (newCover || d.removeCover)) await deleteImageFile(existing.cover);
  if (existing?.pdf && (newPdf || d.removePdf)) await deleteArticlePdf(existing.pdf);
  updateTag("articles");
  redirect(fd.get("_next") === "preview" ? `/admin/artikel/${savedId}/pratinjau` : "/admin/artikel");
}

export async function uploadArticleImage(fd: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const f = fd.get("image");
  if (!(f instanceof File)) return { error: "File tidak ada" };
  const r = await saveImage(f, "articles");
  return "error" in r ? { error: r.error } : { url: r.url };
}

export async function deleteArticle(id: number) {
  await requireAdmin();
  const [a] = await db.delete(articles).where(eq(articles.id, id)).returning({ cover: articles.coverImageUrl, pdf: articles.pdfFile });
  if (a?.cover) await deleteImageFile(a.cover);
  if (a?.pdf) await deleteArticlePdf(a.pdf);
  updateTag("articles");
  redirect("/admin/artikel");
}

const catSchema = z.object({ name: z.string().trim().min(2, "Minimal 2 karakter").max(60), sortOrder: z.coerce.number().int().min(0).max(999).default(0) });
export type CatState = { ok?: boolean; error?: string };

export async function saveArticleCategory(id: number | null, _: CatState, fd: FormData): Promise<CatState> {
  await requireAdmin();
  const p = catSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const slug = slugify(p.data.name);
  const [dupe] = await db.select({ id: articleCategories.id }).from(articleCategories).where(eq(articleCategories.slug, slug));
  if (dupe && dupe.id !== id) return { error: "Nama kategori sudah dipakai" };
  if (id) await db.update(articleCategories).set({ ...p.data, slug }).where(eq(articleCategories.id, id));
  else await db.insert(articleCategories).values({ ...p.data, slug });
  updateTag("articles");
  return { ok: true };
}

export async function deleteArticleCategory(id: number) {
  await requireAdmin();
  await db.delete(articleCategories).where(eq(articleCategories.id, id)); // artikel terkait jadi tanpa kategori
  updateTag("articles");
  redirect("/admin/artikel/kategori");
}
