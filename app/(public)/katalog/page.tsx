import { PageHeader } from "@/components/layout/PageHeader";
import Link from "next/link";
import { Suspense } from "react";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";
import { AutoSubmitSelect } from "@/components/catalog/AutoSubmitSelect";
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

const sorts = [["terbaru", "Terbaru"], ["nama", "Nama A–Z"], ["harga-asc", "Harga terendah"], ["harga-desc", "Harga tertinggi"]] as const;

/** Bilah cari: input + urutan dalam satu kapsul, kategori sebagai chip di bawahnya. */
async function SearchBar({ searchParams }: { searchParams: SP }) {
  const [sp, categories] = await Promise.all([searchParams, listCategories()]);
  const q = one(sp.q);
  const cat = one(sp.kategori);
  const sort = one(sp.urut) || "terbaru";
  const chip = (slug: string) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q); if (slug) u.set("kategori", slug); if (sort !== "terbaru") u.set("urut", sort);
    return `/katalog${u.size ? `?${u}` : ""}`;
  };
  return (
    <div className="rounded-[2rem] bg-white p-2 shadow-[0_24px_60px_-30px_rgb(14_42_32/.5)] ring-1 ring-deep-forest/5">
      <form role="search" action="/katalog" className="group/s flex flex-wrap items-center gap-2 sm:flex-nowrap">
        {cat && <input type="hidden" name="kategori" value={cat} />}
        <label htmlFor="q" className="sr-only">Cari produk</label>
        <div className="flex min-w-0 flex-1 basis-full items-center gap-1 rounded-full bg-ivory p-1 ring-1 ring-deep-forest/10 transition-shadow focus-within:bg-white focus-within:ring-2 focus-within:ring-sage sm:basis-auto">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-deep-forest">
            <AglaoLeaf variant="red" seed={4} className="h-9 w-auto translate-y-1 rotate-[24deg] transition-transform duration-700 ease-(--ease-leaf) group-focus-within/s:rotate-[-8deg]" />
          </span>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Cari nama tanaman…" className="min-w-0 flex-1 bg-transparent px-2 py-2 text-base placeholder:text-muted/70 focus:outline-none" />
        </div>
        <label htmlFor="urut" className="sr-only">Urutkan</label>
        <div className="relative flex-1 sm:flex-none">
          <AutoSubmitSelect id="urut" name="urut" defaultValue={sort} className="min-h-12 w-full appearance-none rounded-full bg-ivory py-2 pl-5 pr-10 text-sm font-medium text-deep-forest ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage">
            {sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </AutoSubmitSelect>
          <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m7 10 5 5 5-5" /></svg>
        </div>
        <button className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-deep-forest px-6 text-sm font-semibold text-ivory transition-colors hover:bg-forest">
          <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></svg>
          Cari
        </button>
      </form>
      <nav aria-label="Saring kategori" className="mt-2 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {[{ slug: "", name: "Semua" }, ...categories].map((c) => {
          const on = cat === c.slug;
          return (
            <Link key={c.slug || "all"} href={chip(c.slug)} aria-current={on ? "page" : undefined} scroll={false}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm transition-colors ${on ? "bg-blush font-semibold text-deep-forest" : "text-muted hover:bg-soft-sage hover:text-deep-forest"}`}>
              {c.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default function Katalog({ searchParams }: { searchParams: SP }) {
  return (
    <>
    <PageHeader title="Katalog" description="Cari berdasarkan nama, saring per kelompok, lalu tanya ketersediaan lewat WhatsApp." leaf="red" seed={6} />
    <Container className="relative z-10 -mt-10 sm:-mt-12">
      <Suspense fallback={<Skeleton className="h-[7.5rem] rounded-[2rem]" />}>
        <SearchBar searchParams={searchParams} />
      </Suspense>
      <div className="mt-10">
        <Suspense fallback={<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[4/5]" />)}</div>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </Container>
    </>
  );
}
