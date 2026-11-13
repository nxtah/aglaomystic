import { Suspense } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCard } from "@/components/catalog/ProductCard";
import { listCategories, listProducts } from "@/lib/queries/public";

export const metadata = { title: "Katalog", description: "Katalog tanaman hias Aglaomystic.", alternates: { canonical: "/katalog" } };

const PAGE_SIZE = 8;
type SP = Promise<{ [k: string]: string | string[] | undefined }>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Results({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q).trim().toLowerCase();
  const cat = one(sp.kategori);
  const sort = one(sp.urut) || "terbaru";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const { items, total } = await listProducts({ q, category: cat || undefined, sort, page, pageSize: PAGE_SIZE });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q); if (cat) u.set("kategori", cat); if (sort !== "terbaru") u.set("urut", sort); u.set("page", String(p));
    return `/katalog?${u}`;
  };

  if (!items.length)
    return <EmptyState title="Produk tidak ditemukan" description="Coba kata kunci atau kategori lain." action={<Button href="/katalog" variant="secondary">Reset filter</Button>} />;
  return (
    <>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {items.map((p, i) => (
          <Reveal key={p.slug} index={i % 4}><ProductCard slug={p.slug} name={p.name} category={p.categoryName} price={p.price} available={p.availability !== "out_of_stock"} imageUrl={p.imageUrl} imageAlt={p.imageAlt} placeholder={p.isSeed} /></Reveal>
        ))}
      </div>
      {pages > 1 && (
        <nav aria-label="Halaman" className="mt-10 flex justify-center gap-2">
          {page > 1 && <Button href={qs(page - 1)} variant="secondary">Sebelumnya</Button>}
          <span className="self-center text-sm text-muted">Halaman {page} dari {pages}</span>
          {page < pages && <Button href={qs(page + 1)} variant="secondary">Berikutnya</Button>}
        </nav>
      )}
    </>
  );
}

async function Filters() {
  const categories = await listCategories();
  return (
    <>
      <label className="sr-only" htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" className="rounded-lg border border-line bg-white px-4 py-3 text-sm">
        <option value="">Semua kategori</option>
        {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select>
    </>
  );
}

export default function Katalog({ searchParams }: { searchParams: SP }) {
  return (
    <Container className="py-12">
      <h1 className="text-5xl">Katalog</h1>
      <form role="search" className="mt-8 grid gap-3 sm:grid-cols-[1fr_200px_200px_auto]">
        <label className="sr-only" htmlFor="q">Cari produk</label>
        <input id="q" name="q" type="search" placeholder="Cari nama produk" className="rounded-lg border border-line bg-white px-4 py-3 text-sm" />
        <Filters />
        <label className="sr-only" htmlFor="urut">Urutkan</label>
        <select id="urut" name="urut" className="rounded-lg border border-line bg-white px-4 py-3 text-sm">
          <option value="terbaru">Terbaru</option>
          <option value="nama">Nama A–Z</option>
          <option value="harga-asc">Harga terendah</option>
          <option value="harga-desc">Harga tertinggi</option>
        </select>
        <Button type="submit">Terapkan</Button>
      </form>
      <div className="mt-10">
        <Suspense fallback={<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[4/5]" />)}</div>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </Container>
  );
}
