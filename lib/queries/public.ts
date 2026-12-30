"use cache";

import { and, asc, desc, eq, ilike, ne, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { articleCategories, articles, categories, productImages, products, testimonials } from "@/lib/db/schema";

// Hanya kolom publik. costPrice, stockQuantity, dan sku sengaja tidak dipilih.
const productCols = {
  slug: products.slug,
  name: products.name,
  shortDescription: products.shortDescription,
  description: products.description,
  careNotes: products.careNotes,
  price: products.sellingPrice,
  availability: products.availability,
  createdAt: products.createdAt,
  isSeed: products.isSeed,
  imageUrl: sql<string | null>`(select image_url from product_images pi where pi.product_id = ${products.id} order by pi.sort_order, pi.id limit 1)`,
  imageAlt: sql<string | null>`(select alt_text from product_images pi where pi.product_id = ${products.id} order by pi.sort_order, pi.id limit 1)`,
  id: products.id,
  categorySlug: categories.slug,
  categoryName: categories.name,
};

const published = and(eq(products.status, "published"), eq(categories.status, "published"));

export async function listCategories() {
  cacheTag("catalog");
  cacheLife("minutes");
  return db
    .select({
      slug: categories.slug,
      name: categories.name,
      description: categories.description,
      productCount: sql<number>`count(${products.id}) filter (where ${products.status} = 'published')`.mapWith(Number),
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .where(eq(categories.status, "published"))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.name));
}

export async function listProducts(opts: { q?: string; category?: string; sort?: string; page: number; pageSize: number }) {
  cacheTag("catalog");
  cacheLife("minutes");
  const where = and(published, opts.category ? eq(categories.slug, opts.category) : undefined, opts.q ? ilike(products.name, `%${opts.q.replace(/[%_\\]/g, "\\$&")}%`) : undefined);
  const order =
    opts.sort === "nama" ? [asc(products.name)]
    : opts.sort === "harga-asc" ? [sql`${products.sellingPrice} asc nulls last`]
    : opts.sort === "harga-desc" ? [sql`${products.sellingPrice} desc nulls last`]
    : [desc(products.createdAt)];
  const base = db.select(productCols).from(products).innerJoin(categories, eq(products.categoryId, categories.id));
  const [items, [{ total }]] = await Promise.all([
    base.where(where).orderBy(...order).limit(opts.pageSize).offset((opts.page - 1) * opts.pageSize),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).where(where),
  ]);
  return { items, total };
}

export async function listFeaturedProducts(limit = 4) {
  cacheTag("catalog");
  cacheLife("minutes");
  return db.select(productCols).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).where(published).orderBy(desc(products.createdAt)).limit(limit);
}

export async function getProduct(slug: string) {
  cacheTag("catalog");
  cacheLife("minutes");
  const [p] = await db.select(productCols).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).where(and(published, eq(products.slug, slug))).limit(1);
  if (!p) return null;
  const images = await db.select({ url: productImages.imageUrl, alt: productImages.altText }).from(productImages).where(eq(productImages.productId, p.id)).orderBy(asc(productImages.sortOrder), asc(productImages.id));
  return { ...p, images };
}

export async function listRelatedProducts(categorySlug: string, excludeSlug: string, limit = 4) {
  cacheTag("catalog");
  cacheLife("minutes");
  return db.select(productCols).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).where(and(published, eq(categories.slug, categorySlug), ne(products.slug, excludeSlug))).orderBy(desc(products.createdAt)).limit(limit);
}

export async function listProductSlugs() {
  cacheTag("catalog");
  const rows = await db.select({ slug: products.slug }).from(products).where(eq(products.status, "published"));
  return rows.map((r) => r.slug);
}

const articleCols = {
  slug: articles.slug, title: articles.title, excerpt: articles.excerpt, content: articles.content, publishedAt: articles.publishedAt,
  seoTitle: articles.seoTitle, seoDescription: articles.seoDescription, coverImageUrl: articles.coverImageUrl,
  layout: articles.layout, isFeatured: articles.isFeatured, categorySlug: articleCategories.slug, categoryName: articleCategories.name,
  hasPdf: sql<boolean>`${articles.pdfFile} is not null`,
};
// Terbit dan tanggal publikasi sudah lewat (artikel terjadwal belum tampil). now() dihitung di DB.
const articleVisible = and(eq(articles.status, "published"), sql`${articles.publishedAt} <= now()`);

export async function listArticles(opts: { category?: string } = {}) {
  cacheTag("articles");
  cacheLife("minutes");
  return db.select(articleCols).from(articles).leftJoin(articleCategories, eq(articleCategories.id, articles.categoryId))
    .where(and(articleVisible, opts.category ? eq(articleCategories.slug, opts.category) : undefined))
    .orderBy(desc(articles.isFeatured), asc(articles.sortOrder), desc(articles.publishedAt));
}

export async function listArticleCategories() {
  cacheTag("articles");
  cacheLife("minutes");
  return db.select({ slug: articleCategories.slug, name: articleCategories.name, n: sql<number>`count(${articles.id})`.mapWith(Number) })
    .from(articleCategories).innerJoin(articles, and(eq(articles.categoryId, articleCategories.id), articleVisible))
    .groupBy(articleCategories.id).orderBy(asc(articleCategories.sortOrder), asc(articleCategories.name));
}

export async function getArticle(slug: string) {
  cacheTag("articles");
  cacheLife("minutes");
  const [a] = await db.select(articleCols).from(articles).leftJoin(articleCategories, eq(articleCategories.id, articles.categoryId))
    .where(and(articleVisible, eq(articles.slug, slug))).limit(1);
  return a ?? null;
}

export async function listArticleSlugs() {
  cacheTag("articles");
  const rows = await db.select({ slug: articles.slug }).from(articles).where(articleVisible);
  return rows.map((r) => r.slug);
}

export async function listTestimonials() {
  cacheTag("testimonials");
  cacheLife("minutes");
  // Hanya yang terbit DAN ada persetujuan pelanggan.
  return db.select({ id: testimonials.id, displayName: testimonials.displayName, content: testimonials.content }).from(testimonials).where(and(eq(testimonials.status, "published"), eq(testimonials.consentConfirmed, true)));
}
