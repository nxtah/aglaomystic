import type { MetadataRoute } from "next";
import { listArticleSlugs, listProductSlugs } from "@/lib/queries/public";
import { abs } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, articles] = await Promise.all([listProductSlugs(), listArticleSlugs()]);
  return [
    ...["/", "/katalog", "/kategori", "/artikel", "/layanan", "/tentang", "/kontak"].map((p) => ({ url: abs(p) })),
    ...products.map((s) => ({ url: abs(`/katalog/${s}`) })),
    ...articles.map((s) => ({ url: abs(`/artikel/${s}`) })),
  ];
}
