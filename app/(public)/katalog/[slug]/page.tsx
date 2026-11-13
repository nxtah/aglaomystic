import Image from "next/image";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/catalog/ProductCard";
import { JsonLd } from "@/components/JsonLd";
import { formatIDR } from "@/lib/format";
import { abs } from "@/lib/site";
import { getProduct, listProductSlugs, listRelatedProducts } from "@/lib/queries/public";

export async function generateStaticParams() {
  return (await listProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const img = p.images[0];
  return {
    title: p.name,
    description: p.shortDescription ?? undefined,
    alternates: { canonical: `/katalog/${p.slug}` },
    openGraph: { title: p.name, description: p.shortDescription ?? undefined, images: img ? [{ url: img.url, alt: img.alt }] : undefined },
    robots: p.isSeed ? { index: false } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const related = await listRelatedProducts(p.categorySlug, p.slug);
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Katalog", item: abs("/katalog") },
      { "@type": "ListItem", position: 2, name: p.categoryName, item: abs(`/katalog?kategori=${p.categorySlug}`) },
      { "@type": "ListItem", position: 3, name: p.name },
    ] },
    // Product hanya bila ada harga (offers wajib menurut Google); produk contoh tidak diberi structured data.
    ...(p.price != null && !p.isSeed ? [{ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.shortDescription ?? undefined, image: p.images.map((i) => abs(i.url)), category: p.categoryName,
      offers: { "@type": "Offer", price: p.price, priceCurrency: "IDR", availability: `https://schema.org/${p.availability === "out_of_stock" ? "OutOfStock" : p.availability === "preorder" ? "PreOrder" : "InStock"}`, url: abs(`/katalog/${p.slug}`) } }] : []),
  ];
  return (
    <Container className="py-12">
      <JsonLd data={ld} />
      <nav aria-label="Breadcrumb" className="text-xs text-muted">Katalog / {p.categoryName} / {p.name}</nav>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        {p.images.length > 0 ? (
          <div className="space-y-4">
            {p.images.map((img, i) => (
              <Image key={img.url} src={img.url} alt={img.alt} width={800} height={1000} sizes="(min-width: 768px) 50vw, 100vw" priority={i === 0} className="aspect-[4/5] w-full rounded-sm object-cover" />
            ))}
          </div>
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center rounded-sm bg-soft-sage p-6 text-center text-sm text-muted">Foto produk belum tersedia</div>
        )}
        <div>
          <Badge tone={p.availability === "out_of_stock" ? "muted" : "success"}>{p.availability === "out_of_stock" ? "Stok habis" : p.availability === "preorder" ? "Pre-order" : "Tersedia"}</Badge>
          <h1 className="mt-3 text-5xl">{p.name}</h1>
          <p className="mt-3 text-xl">{p.price === null ? "Hubungi kami untuk harga" : formatIDR(p.price)}</p>
          <p className="mt-6 whitespace-pre-line text-muted">{p.description}</p>
          {p.careNotes.length > 0 && (
            <section className="mt-6">
              <h2 className="text-2xl">Ringkasan perawatan</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{p.careNotes.map((c) => <li key={c}>{c}</li>)}</ul>
            </section>
          )}
          <Button href={`/kontak?produk=${p.slug}`} className="mt-8">Konsultasi / Pesan via WhatsApp</Button>
          {p.isSeed && <p className="mt-3 text-xs text-muted">Contoh tampilan. Data asli dari CMS menyusul.</p>}
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-3xl">Produk terkait</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.slug} slug={r.slug} name={r.name} category={r.categoryName} price={r.price} available={r.availability !== "out_of_stock"} imageUrl={r.imageUrl} imageAlt={r.imageAlt} placeholder={r.isSeed} />)}
          </div>
        </section>
      )}
    </Container>
  );
}
