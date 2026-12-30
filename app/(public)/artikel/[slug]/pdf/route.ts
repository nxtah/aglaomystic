import { and, eq, isNotNull, sql } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { articles } from "@/lib/db/schema";
import { readArticlePdf } from "@/lib/storage";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const [article] = await db.select({ pdf: articles.pdfFile }).from(articles).where(and(
    eq(articles.slug, slug),
    eq(articles.status, "published"),
    sql`${articles.publishedAt} <= now()`,
    isNotNull(articles.pdfFile),
  )).limit(1);
  const headers = { "Cache-Control": "no-store" };
  if (!article?.pdf) return new Response("PDF tidak ditemukan", { status: 404, headers });

  const bytes = await readArticlePdf(article.pdf).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!bytes) return new Response("PDF tidak ditemukan", { status: 404, headers });
  const filename = slug.replace(/[^a-z0-9-]/gi, "").slice(0, 100) || "plant-care";
  return new Response(new Uint8Array(bytes), { headers: {
    ...headers,
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${filename}.pdf"`,
    "X-Content-Type-Options": "nosniff",
  } });
}
