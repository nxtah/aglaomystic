import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { Suspense } from "react";
import { ArticleContent } from "@/components/article/ArticleContent";
import { Leaf } from "@/components/article/Leaf";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { extractH3, firstParagraph, toArticleHtml } from "@/lib/html";
import { listArticleCategories, listArticles } from "@/lib/queries/public";
import hero from "@/public/images/hero-greenhouse.webp";

export const metadata = {
  title: "Edukasi Aglaonema",
  description: "Filosofi, panduan perawatan, dan tips menjaga Aglaonema tetap sehat dari Aglaomystic.",
  alternates: { canonical: "/artikel" },
};

type Article = Awaited<ReturnType<typeof listArticles>>[number];
type SP = Promise<{ kategori?: string }>;

export default function Edukasi({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <section className="grain relative isolate overflow-hidden rounded-b-[2.5rem] bg-deep-forest text-ivory sm:rounded-b-[4rem]">
        <Image src={hero} alt="" fill priority placeholder="blur" sizes="100vw" quality={70} className="intro-image -z-10 object-cover object-[85%_60%] lg:object-[100%_55%]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-deep-forest/90 via-deep-forest/70 to-deep-forest/20" />
        <Container className="intro pb-20 pt-36 sm:pb-28 sm:pt-44">
          <p style={{ "--i": 0 } as React.CSSProperties} className="inline-flex items-center gap-2 rounded-full bg-ivory/10 px-4 py-2 text-sm text-ivory/85 ring-1 ring-ivory/15"><span aria-hidden className="size-2 rounded-full bg-blush" />The Art of Rare Aglaonema</p>
          <h1 style={{ "--i": 1 } as React.CSSProperties} className="display-xl mt-4 max-w-[12ch] text-6xl text-ivory sm:text-8xl">Edukasi Aglaonema</h1>
          <p style={{ "--i": 2 } as React.CSSProperties} className="mt-5 max-w-[46ch] leading-relaxed text-ivory/85">Filosofi, panduan perawatan, dan tips menjaga Aglaonema tetap sehat.</p>
        </Container>
      </section>
      <Suspense fallback={<Container className="py-16"><Skeleton className="h-96" /></Container>}>
        <Hub searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Hub({ searchParams }: { searchParams: SP }) {
  const { kategori } = await searchParams;
  const [articles, cats] = await Promise.all([listArticles({ category: kategori }), listArticleCategories()]);

  const filters = cats.length > 1 && (
    <nav aria-label="Kategori artikel" className="border-b border-line">
      <Container className="flex gap-2 overflow-x-auto py-4">
        {[{ slug: "", name: "Semua" }, ...cats].map((c) => {
          const active = (kategori ?? "") === c.slug;
          return (
            <Link key={c.slug || "all"} href={c.slug ? `/artikel?kategori=${c.slug}` : "/artikel"} aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm ${active ? "bg-forest text-ivory" : "border border-line hover:bg-soft-sage"}`}>{c.name}</Link>
          );
        })}
      </Container>
    </nav>
  );

  if (articles.length === 0)
    return <>{filters}<Container className="py-16"><EmptyState title="Belum ada artikel" description="Artikel edukasi akan tampil di sini setelah diterbitkan." action={<Button href="/artikel" variant="secondary">Lihat semua artikel</Button>} /></Container></>;

  // Dengan filter kategori: daftar sederhana.
  if (kategori) return <>{filters}<Container className="py-14"><ArticleList items={articles} /></Container><CatalogCta /></>;

  const featured = articles.find((a) => a.isFeatured) ?? articles[0];
  const rest = articles.filter((a) => a !== featured);
  const sections = rest.slice(0, 3);
  const more = rest.slice(3);

  return (
    <>
      {filters}
      <Featured a={featured} />
      {sections.map((a) => (a.layout === "values" ? <ValuesSection key={a.slug} a={a} /> : a.layout === "steps" ? <StepsSection key={a.slug} a={a} /> : <StandardSection key={a.slug} a={a} />))}
      {more.length > 0 && (
        <Container className="py-16">
          <h2 data-lines className="text-5xl">Artikel lainnya</h2>
          <div className="mt-6"><ArticleList items={more} /></div>
        </Container>
      )}
      <CatalogCta />
    </>
  );
}

const summary = (a: Article) => a.excerpt || firstParagraph(toArticleHtml(a.content));
const ReadLink = ({ a, label = "Baca selengkapnya" }: { a: Article; label?: string }) => (
  <Link href={`/artikel/${a.slug}`} className="mt-6 inline-flex min-h-11 items-center text-sm font-medium text-forest underline underline-offset-4">{label}<span className="sr-only">: {a.title}</span></Link>
);

function Featured({ a }: { a: Article }) {
  return (
    <section aria-labelledby="featured-title" className="py-20 sm:py-28">
      <Container className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <Reveal className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-soft-sage sm:aspect-[4/3] lg:aspect-[4/5]">
          <Image src={a.coverImageUrl ?? hero} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover object-[12%_40%]" />
        </Reveal>
        <Reveal index={1}>
          {a.categoryName && <p className="text-sm text-muted">{a.categoryName}</p>}
          <h2 id="featured-title" className="mt-3 text-4xl sm:text-5xl lg:text-6xl"><Link href={`/artikel/${a.slug}`} className="hover:underline hover:underline-offset-8">{a.title}</Link></h2>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-charcoal">{summary(a)}</p>
          <ReadLink a={a} />
        </Reveal>
      </Container>
    </section>
  );
}

function StepsSection({ a }: { a: Article }) {
  const steps = extractH3(toArticleHtml(a.content));
  return (
    <section aria-labelledby={`s-${a.slug}`} className="border-t border-line py-16 sm:py-20">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          {a.categoryName && <p className="text-sm text-muted">{a.categoryName}</p>}
          <h2 id={`s-${a.slug}`} className="mt-3 text-4xl sm:text-5xl">{a.title}</h2>
          <ReadLink a={a} label="Baca panduan lengkap" />
        </div>
        <ol className="grid gap-x-8 sm:grid-cols-2">
          {steps.map((t, i) => (
            <Reveal as="li" key={i} index={i} className="flex items-baseline gap-4 border-b border-line py-4">
              <span aria-hidden className="w-10 shrink-0 font-display text-3xl font-semibold text-blush">{i + 1}</span>
              <span className="text-lg">{t}</span>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function ValuesSection({ a }: { a: Article }) {
  return (
    <section aria-labelledby={`s-${a.slug}`} className="bg-ivory py-16 sm:py-24">
      <Container>
        <Reveal className="text-center">
          <Leaf className="mx-auto size-10 text-sage" />
          <h2 id={`s-${a.slug}`} className="mt-4 text-4xl sm:text-5xl">{a.title}</h2>
        </Reveal>
        <div className="mt-10"><ArticleContent content={a.content} layout="values" /></div>
        <div className="mt-6 text-center"><ReadLink a={a} label="Buka artikel" /></div>
      </Container>
    </section>
  );
}

function StandardSection({ a }: { a: Article }) {
  return (
    <section className="border-t border-line py-14">
      <Container className="max-w-3xl">
        {a.categoryName && <p className="text-sm text-muted">{a.categoryName}</p>}
        <h2 className="mt-3 text-4xl">{a.title}</h2>
        <p className="mt-4 leading-relaxed">{summary(a)}</p>
        <ReadLink a={a} />
      </Container>
    </section>
  );
}

function ArticleList({ items }: { items: Article[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((a) => (
        <li key={a.slug}>
          <Link href={`/artikel/${a.slug}`} className="group grid gap-2 py-6 md:grid-cols-[1fr_2fr] md:gap-10">
            <span className="font-display text-2xl font-semibold text-deep-forest group-hover:underline group-hover:underline-offset-4">{a.title}</span>
            <span className="text-muted">{summary(a)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CatalogCta() {
  return (
    <section className="grain mx-4 overflow-hidden rounded-[2.5rem] bg-deep-forest text-ivory sm:mx-6">
      <Container className="flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center">
        <p className="max-w-xl font-display text-4xl font-semibold tracking-[-0.03em] text-ivory sm:text-5xl">Yuk, mulai koleksi dan rawat tanamanmu hari ini!</p>
        <Button href="/katalog" variant="light">Lihat katalog Aglaomystic</Button>
      </Container>
    </section>
  );
}
