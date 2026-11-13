import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/JsonLd";
import { Hero } from "@/components/home/Hero";
import { AglaoLeaf, type LeafVariant } from "@/components/botanic/AglaoLeaf";
import { abs } from "@/lib/site";
import { ProductCard } from "@/components/catalog/ProductCard";
import { listArticles, listCategories, listFeaturedProducts, listTestimonials } from "@/lib/queries/public";
import hero from "@/public/images/hero-greenhouse.webp";

const leafFor: LeafVariant[] = ["red", "silver", "emerald", "lipstick"];
// Warna kartu Plant Care yang bertumpuk: tiap kartu punya "daun" sendiri.
const stackTones = [
  { card: "bg-soft-sage text-deep-forest", leaf: "emerald" as const },
  { card: "bg-blush-soft text-deep-forest", leaf: "red" as const },
  { card: "bg-forest text-ivory", leaf: "silver" as const },
];

export default async function Home() {
  const [categories, products, articles, testimonials] = await Promise.all([listCategories(), listFeaturedProducts(6), listArticles(), listTestimonials()]);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: "Aglaomystic", url: abs("/") }} />
      <Hero />

      {/* Pita nama kelompok tanaman yang terus bergerak */}
      {categories.length > 0 && (
        <div aria-hidden className="overflow-hidden py-8">
          <div className="marquee">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {[...categories, ...categories].map((c, i) => (
                  <span key={`${k}-${i}`} className="flex items-center gap-6 pr-6 font-display text-4xl font-semibold tracking-[-0.04em] text-deep-forest/80 sm:text-6xl">
                    {c.name}
                    <AglaoLeaf variant={leafFor[i % 4]} seed={i + 2} className="h-10 w-auto rotate-[30deg] sm:h-14" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kelompok: judul lengket di kiri, daftar besar di kanan */}
      <section className="py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h2 data-lines className="text-5xl sm:text-6xl">Jelajahi per kelompok</h2>
            <p className="mt-5 max-w-[36ch] text-muted">Setiap kelompok punya kebutuhan cahaya dan air yang berbeda. Mulai dari yang paling cocok dengan ruanganmu.</p>
            <div aria-hidden data-rotate="14" className="mt-10 hidden w-40 lg:block">
              <AglaoLeaf variant="red" seed={12} className="h-64 w-auto" />
            </div>
          </div>
          <ul className="border-t border-deep-forest/15">
            {categories.map((c, i) => (
              <li key={c.slug} className="border-b border-deep-forest/15">
                <Link href={`/katalog?kategori=${c.slug}`} className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-5 overflow-hidden py-6 sm:py-8">
                  <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 rounded-3xl bg-soft-sage transition-transform duration-500 ease-(--ease-leaf) group-hover:scale-y-100" />
                  <span aria-hidden className="relative grid size-14 place-items-center overflow-hidden rounded-full bg-deep-forest sm:size-16">
                    <AglaoLeaf variant={leafFor[i % 4]} seed={i * 7 + 1} className="h-14 w-auto translate-y-2 rotate-[24deg] transition-transform duration-700 ease-(--ease-leaf) group-hover:rotate-[-6deg] sm:h-16" />
                  </span>
                  <span className="relative min-w-0">
                    <span className="block font-display text-3xl font-semibold tracking-[-0.035em] text-deep-forest sm:text-5xl">{c.name}</span>
                    {c.description && <span className="mt-1 block truncate text-sm text-muted">{c.description}</span>}
                  </span>
                  <span className="relative pr-2 text-right text-sm text-muted">
                    <span className="block font-display text-2xl font-semibold text-deep-forest">{c.productCount}</span>produk
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Koleksi: di desktop di-pin dan bergeser horizontal, di mobile geser dengan jari */}
      <section id="koleksi" data-hscroll className="overflow-hidden bg-ivory py-16 lg:flex lg:h-[min(100vh,860px)] lg:items-center lg:py-0">
        <div data-track className="flex gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:none] snap-x snap-mandatory sm:px-6 lg:snap-none lg:overflow-visible lg:px-[max(2rem,calc((100vw-1280px)/2+2rem))]">
          <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-between rounded-[2rem] bg-deep-forest p-8 text-ivory sm:w-[22rem] lg:w-[26rem]">
            <div>
              <h2 data-lines className="text-5xl text-ivory sm:text-6xl">Koleksi terbaru</h2>
              <p className="mt-5 text-ivory/70">Tanaman yang baru masuk ke greenhouse kami. Harga dan ketersediaan dikonfirmasi admin.</p>
            </div>
            <div className="mt-10 flex items-end justify-between gap-4">
              <Button href="/katalog" variant="blush">Semua katalog</Button>
              <AglaoLeaf aria-hidden variant="silver" seed={30} className="-mb-8 -mr-6 h-36 w-auto rotate-[20deg]" />
            </div>
          </div>
          {products.map((p) => (
            <div key={p.slug} className="w-[70vw] shrink-0 snap-start sm:w-[20rem] lg:w-[22rem]">
              <ProductCard slug={p.slug} name={p.name} category={p.categoryName} price={p.price} available={p.availability !== "out_of_stock"} imageUrl={p.imageUrl} imageAlt={p.imageAlt} placeholder={p.isSeed} />
            </div>
          ))}
        </div>
      </section>

      {/* Plant Care: kartu bertumpuk yang menempel saat di-scroll */}
      {articles.length > 0 && (
        <section className="py-20 sm:py-28">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 data-lines className="max-w-[12ch] text-5xl sm:text-7xl">Plant Care</h2>
              <Link href="/artikel" className="inline-flex min-h-11 items-center text-deep-forest underline decoration-blush decoration-2 underline-offset-[6px]">Semua panduan</Link>
            </div>
            <ol className="mt-12 space-y-6">
              {articles.slice(0, 3).map((a, i) => {
                const t = stackTones[i % 3];
                return (
                  <li key={a.slug} className="sticky" style={{ top: `${7 + i * 1.5}rem` }}>
                    <Link href={`/artikel/${a.slug}`} className={`group relative grid min-h-[22rem] overflow-hidden rounded-[2.5rem] p-8 shadow-[0_-20px_50px_-30px_rgb(14_42_32/.45)] sm:p-12 md:grid-cols-[1fr_auto] ${t.card}`}>
                      <div className="relative z-10 flex flex-col justify-between gap-10">
                        <p className="text-sm opacity-70">{a.categoryName ?? "Panduan"}</p>
                        <div>
                          <h3 className={`max-w-[18ch] text-4xl sm:text-5xl ${i % 3 === 2 ? "text-ivory" : "text-deep-forest"}`}>{a.title}</h3>
                          {a.excerpt && <p className="mt-4 max-w-[50ch] opacity-80">{a.excerpt}</p>}
                          <span className="mt-6 inline-flex items-center gap-2 font-semibold underline decoration-2 underline-offset-[6px]">Baca panduan</span>
                        </div>
                      </div>
                      <AglaoLeaf aria-hidden variant={t.leaf} seed={40 + i} className="pointer-events-none absolute -bottom-28 -right-10 h-60 w-auto rotate-[-24deg] opacity-50 md:opacity-100 transition-transform duration-1000 ease-(--ease-leaf) group-hover:rotate-[-12deg] md:static md:-mb-24 md:h-[26rem]" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </Container>
        </section>
      )}

      {/* Layanan: foto terbuka dari masker + daun garis tergambar */}
      <section className="pb-8">
        <Container>
          <div className="grain relative grid gap-10 overflow-hidden rounded-[2.5rem] bg-deep-forest p-8 text-ivory sm:p-12 lg:grid-cols-2 lg:items-center lg:p-16">
            <div className="relative z-10">
              <h2 data-lines className="max-w-[14ch] text-5xl text-ivory sm:text-6xl">Konsultasi dan layanan di Jabodetabek</h2>
              <p className="mt-5 max-w-[42ch] text-ivory/70">Cakupan wilayah dan biaya dikonfirmasi melalui admin.</p>
              <Button href="/layanan" variant="light" className="mt-8">Lihat layanan</Button>
            </div>
            <div className="relative">
              <div data-zoom className="relative aspect-[5/4] overflow-hidden rounded-[2rem]">
                <Image src={hero} alt="" fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover object-[70%_50%]" />
              </div>
              <div aria-hidden data-draw-scope className="pointer-events-none absolute -bottom-10 -left-10 text-blush">
                <AglaoLeaf variant="outline" seed={19} className="h-56 w-auto rotate-[-36deg]" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {testimonials.length > 0 && (
        <section className="overflow-hidden pt-20">
          <Container><h2 data-lines className="text-5xl sm:text-6xl">Kata pelanggan</h2></Container>
          <div className="mt-10 overflow-hidden">
            <ul className="marquee gap-5 pl-5">
              {[...testimonials, ...testimonials].map((t, i) => (
                <li key={i} aria-hidden={i >= testimonials.length || undefined} className="w-[20rem] shrink-0 rounded-[2rem] bg-white/80 p-7 ring-1 ring-deep-forest/[0.07] sm:w-[26rem]">
                  <p className="text-lg leading-relaxed text-charcoal">{t.content}</p>
                  <p className="mt-5 text-sm font-semibold text-deep-forest">{t.displayName}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
