import { notFound } from "next/navigation";
import { ArticleView } from "@/components/article/ArticleView";
import { firstParagraph, toArticleHtml } from "@/lib/html";
import { getArticle, listArticles, listArticleSlugs } from "@/lib/queries/public";

export async function generateStaticParams() {
  return (await listArticleSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  const description = a.seoDescription || a.excerpt || firstParagraph(toArticleHtml(a.content), 160);
  return {
    title: a.seoTitle || a.title,
    description,
    alternates: { canonical: `/artikel/${a.slug}` },
    openGraph: { type: "article", title: a.title, description, images: a.coverImageUrl ? [a.coverImageUrl] : undefined },
  };
}

export default async function ArtikelDetail({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const related = (await listArticles()).filter((x) => x.slug !== a.slug).slice(0, 3);
  return <ArticleView article={a} related={related} />;
}
