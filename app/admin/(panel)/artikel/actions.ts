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
import { deleteImageFile, saveImage } from "@/lib/storage";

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
  if (d.status === "published" && !content.replace(/<[^>]+>/g, "").trim()) return { fieldErrors: { content: "Isi artikel kosong" } };

  const [existing] = id ? await db.select({ publishedAt: articles.publishedAt, cover: articles.coverImageUrl }).from(articles).where(eq(articles.id, id)) : [];
  let coverImageUrl = existing?.cover ?? null;
  const file = fd.get("cover");
  if (file instanceof File && file.size > 0) {
    const r = await saveImage(file, "articles");
    if ("error" in r) return { fieldErrors: { cover: r.error } };
    if (coverImageUrl) await deleteImageFile(coverImageUrl);
    coverImageUrl = r.url;
  } else if (d.removeCover && coverImageUrl) {
    await deleteImageFile(coverImageUrl);
    coverImageUrl = null;
  }

  // Tanggal publikasi diinput dalam WIB. Kosong + terbit = sekarang.
  const chosen = d.publishedAt ? new Date(`${d.publishedAt}:00+07:00`) : null;
  const publishedAt = chosen ?? existing?.publishedAt ?? (d.status === "published" ? new Date() : null);

  const values = {
    title: d.title, slug, excerpt: d.excerpt || null, content, status: d.status, isSeed: false,
    categoryId: d.categoryId, layout: d.layout, isFeatured: d.isFeatured, sortOrder: d.sortOrder,
    coverImageUrl, publishedAt, seoTitle: d.seoTitle || null, seoDescription: d.seoDescription || null,
  };
  const savedId = await db.transaction(async (tx) => {
    let aid = id;
    if (aid) await tx.update(articles).set(values).where(eq(articles.id, aid));
    else [{ id: aid }] = await tx.insert(articles).values(values).returning({ id: articles.id });
    // Hanya satu artikel unggulan.
    if (d.isFeatured) await tx.update(articles).set({ isFeatured: false }).where(and(eq(articles.isFeatured, true), ne(articles.id, aid!)));
    return aid!;
  });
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
  const [a] = await db.delete(articles).where(eq(articles.id, id)).returning({ cover: articles.coverImageUrl });
  if (a?.cover) await deleteImageFile(a.cover);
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
