import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { JsonLd } from "@/components/JsonLd";
import { Hero } from "@/components/home/Hero";
import { abs } from "@/lib/site";
import { ProductCard } from "@/components/catalog/ProductCard";
import { listArticles, listCategories, listFeaturedProducts, listTestimonials } from "@/lib/queries/public";

export default async function Home() {
  const [categories, products, articles, testimonials] = await Promise.all([listCategories(), listFeaturedProducts(4), listArticles(), listTestimonials()]);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: "Aglaomystic", url: abs("/") }} />
      <Hero />

      <section className="py-16">
        <Container>
          <Reveal><h2 className="text-4xl sm:text-5xl">Jelajahi per kelompok</h2></Reveal>
          <ul className="mt-8 border-t border-line">
            {categories.map((c, i) => (
              <Reveal as="li" index={i} key={c.slug} className="border-b border-line">
                <Link href={`/katalog?kategori=${c.slug}`} className="grid items-baseline gap-1 py-5 transition-colors hover:bg-soft-sage/60 md:grid-cols-[1fr_2fr_auto] md:gap-8 md:px-3">
                  <span className="font-serif text-3xl text-forest">{c.name}</span>
                  <span className="text-sm text-muted">{c.description}</span>
                  <span className="text-sm text-muted">{c.productCount} produk</span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <section>
        <Container>
          <Reveal><h2 className="text-4xl sm:text-5xl">Koleksi terbaru</h2></Reveal>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {products.map((p, i) => <Reveal index={i} key={p.slug}><ProductCard slug={p.slug} name={p.name} category={p.categoryName} price={p.price} available={p.availability !== "out_of_stock"} imageUrl={p.imageUrl} imageAlt={p.imageAlt} placeholder={p.isSeed} /></Reveal>)}
          </div>
        </Container>
      </section>

      <section className="mt-20">
        <Container>
          <Reveal><h2 className="text-4xl">Plant Care</h2></Reveal>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {articles.slice(0, 3).map((a) => (
              <li key={a.slug}><Link href={`/artikel/${a.slug}`}><Card className="h-full hover:bg-soft-sage"><h3 className="text-2xl">{a.title}</h3><p className="mt-2 text-sm text-muted">{a.excerpt}</p></Card></Link></li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="mt-20 bg-soft-sage py-14">
        <Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Reveal><h2 className="text-4xl">Konsultasi dan layanan di Jabodetabek</h2></Reveal>
            <p className="mt-2 text-sm text-muted">Cakupan wilayah dan biaya dikonfirmasi melalui admin.</p>
          </div>
          <Button href="/layanan">Lihat layanan</Button>
        </Container>
      </section>

      {testimonials.length > 0 && (
        <section className="mt-20">
          <Container>
            <h2 className="text-4xl">Kata Pelanggan</h2>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {testimonials.map((t) => <li key={t.id}><Card><p>{t.content}</p><p className="mt-3 text-sm text-muted">{t.displayName}</p></Card></li>)}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
