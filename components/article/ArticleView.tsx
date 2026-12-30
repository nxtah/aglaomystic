import Image from "next/image";
import Link from "next/link";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";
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
        <header className="grain relative overflow-hidden rounded-b-[2.5rem] bg-deep-forest text-ivory sm:rounded-b-[4rem]">
          <div aria-hidden className="pointer-events-none absolute -left-16 bottom-0 opacity-80" data-parallax="0.3"><AglaoLeaf variant="silver" seed={a.title.length} className="h-72 w-auto rotate-[30deg]" /></div>
          <div aria-hidden className="pointer-events-none absolute -right-12 top-20 opacity-80" data-parallax="0.5"><AglaoLeaf variant="red" seed={a.title.length + 5} className="h-64 w-auto -rotate-[140deg]" /></div>
          <Container className="relative max-w-4xl pb-20 pt-36 text-center sm:pb-24 sm:pt-44">
            <nav aria-label="Breadcrumb" className="text-sm text-ivory/60">
              <Link href="/artikel" className="underline-offset-4 hover:underline">Edukasi</Link>
              {a.categoryName && <> / <Link href={`/artikel?kategori=${a.categorySlug}`} className="underline-offset-4 hover:underline">{a.categoryName}</Link></>}
            </nav>
            <h1 data-lines className="mx-auto mt-5 max-w-[18ch] text-5xl text-ivory sm:text-6xl lg:text-7xl">{a.title}</h1>
            {a.publishedAt && <time dateTime={a.publishedAt.toISOString()} className="mt-6 block text-sm text-ivory/60">{fmt(a.publishedAt)}</time>}
          </Container>
        </header>
        {a.coverImageUrl && (
          <Container className="-mt-10 max-w-5xl sm:-mt-14">
            <Image src={a.coverImageUrl} alt="" width={1600} height={900} sizes="(min-width: 1024px) 1024px, 100vw" priority className="relative aspect-[16/9] w-full rounded-[2rem] object-cover shadow-[0_30px_60px_-30px_rgb(14_42_32/.6)]" />
          </Container>
        )}
        <Container className="py-12 sm:py-16">
          <ArticleContent content={a.content} layout={a.layout} />
          {a.hasPdf && (
            <div className="mx-auto mt-8 max-w-2xl rounded-[1.5rem] bg-soft-sage p-5 text-center">
              {preview ? <p>PDF terlampir. Pengunjung bisa mengunduh setelah artikel terbit.</p> : (
                <a href={`/artikel/${encodeURIComponent(a.slug)}/pdf`} className="inline-flex min-h-12 items-center rounded-full bg-deep-forest px-6 text-sm font-semibold text-ivory hover:bg-forest">Unduh PDF</a>
              )}
            </div>
          )}
        </Container>
      </article>

      <section className="mx-4 overflow-hidden rounded-[2.5rem] bg-soft-sage sm:mx-6">
        <Container className="flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <p className="max-w-xl font-display text-4xl font-semibold tracking-[-0.03em] text-deep-forest">Sudah siap merawat Aglaonema pilihanmu?</p>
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
                  <span className="font-display text-2xl font-semibold text-deep-forest group-hover:underline group-hover:underline-offset-4">{r.title}</span>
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
