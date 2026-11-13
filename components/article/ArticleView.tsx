import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { getArticle } from "@/lib/queries/public";
import { abs } from "@/lib/site";
import { ArticleContent } from "./ArticleContent";

const fmt = (d: Date) => d.toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });

type A = NonNullable<Awaited<ReturnType<typeof getArticle>>>;

/** Tampilan artikel publik. Dipakai juga oleh pratinjau admin. */
export function ArticleView({ article: a, related, preview }: { article: A; related: { slug: string; title: string; categoryName: string | null }[]; preview?: boolean }) {
  return (
    <>
      {!preview && (
        <JsonLd data={[
          { "@context": "https://schema.org", "@type": "Article", headline: a.title, datePublished: a.publishedAt?.toISOString(), image: a.coverImageUrl ? [abs(a.coverImageUrl)] : undefined, publisher: { "@type": "Organization", name: "Aglaomystic" } },
          { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "Edukasi", item: abs("/artikel") },
            { "@type": "ListItem", position: 2, name: a.title },
          ] },
        ]} />
      )}
      <article>
        <header className="border-b border-line">
          <Container className="max-w-4xl py-12 text-center sm:py-16">
            <nav aria-label="Breadcrumb" className="text-sm text-muted">
              <Link href="/artikel" className="underline-offset-4 hover:underline">Edukasi</Link>
              {a.categoryName && <> / <Link href={`/artikel?kategori=${a.categorySlug}`} className="underline-offset-4 hover:underline">{a.categoryName}</Link></>}
            </nav>
            <h1 className="mx-auto mt-5 max-w-[20ch] text-4xl sm:text-5xl lg:text-6xl">{a.title}</h1>
            {a.publishedAt && <time dateTime={a.publishedAt.toISOString()} className="mt-5 block text-sm text-muted">{fmt(a.publishedAt)}</time>}
          </Container>
        </header>
        {a.coverImageUrl && (
          <Container className="mt-10 max-w-5xl">
            <Image src={a.coverImageUrl} alt="" width={1600} height={900} sizes="(min-width: 1024px) 1024px, 100vw" priority className="aspect-[16/9] w-full rounded-sm object-cover" />
          </Container>
        )}
        <Container className="py-12 sm:py-16"><ArticleContent content={a.content} layout={a.layout} /></Container>
      </article>

      <section className="bg-soft-sage">
        <Container className="flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <p className="max-w-xl font-serif text-3xl text-forest">Sudah siap merawat Aglaonema pilihanmu?</p>
          <Button href="/katalog">Lihat katalog</Button>
        </Container>
      </section>

      {related.length > 0 && (
        <Container className="py-14">
          <h2 className="text-3xl">Bacaan lainnya</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/artikel/${r.slug}`} className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="font-serif text-2xl text-forest group-hover:underline group-hover:underline-offset-4">{r.title}</span>
                  {r.categoryName && <span className="text-sm text-muted">{r.categoryName}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      )}
    </>
  );
}
