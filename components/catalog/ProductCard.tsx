import { FadeImage as Image } from "@/components/motion/FadeImage";
import Link from "next/link";
import { AglaoLeaf, type LeafVariant } from "@/components/botanic/AglaoLeaf";
import { formatIDR } from "@/lib/format";

type Props = {
  slug: string;
  name: string;
  category: string;
  price: number | null;
  available: boolean;
  imageUrl?: string | null;
  imageAlt?: string | null;
  placeholder?: boolean;
};

const variants: LeafVariant[] = ["red", "silver", "emerald", "lipstick"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);

export function ProductCard({ slug, name, category, price, available, imageUrl, imageAlt, placeholder }: Props) {
  const h = hash(slug);
  return (
    <Link href={`/katalog/${slug}`} className="group block rounded-[2rem] focus-visible:outline-offset-4">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-soft-sage">
        {imageUrl ? (
          <Image src={imageUrl} alt={imageAlt || name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 ease-(--ease-leaf) group-hover:scale-[1.05]" />
        ) : (
          // Tanpa foto: ilustrasi daun prosedural sesuai produk, bukan kotak kosong.
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_100%,#c9dcc4,transparent_60%)]">
            <AglaoLeaf variant={variants[h % 4]} seed={h} className="absolute bottom-[-6%] left-1/2 h-[92%] w-auto -translate-x-1/2 rotate-[-8deg] transition-transform duration-700 ease-(--ease-leaf) group-hover:rotate-[2deg]" />
          </div>
        )}
        <div className="absolute inset-x-3 top-3 flex justify-between gap-2 text-xs">
          {placeholder ? <span className="rounded-full bg-ivory/90 px-3 py-1 text-muted backdrop-blur">Contoh tampilan</span> : <span />}
          {!available && <span className="rounded-full bg-deep-forest px-3 py-1 text-ivory">Stok habis</span>}
        </div>
        <span aria-hidden className="absolute bottom-3 right-3 grid size-11 translate-y-2 place-items-center rounded-full bg-ivory text-deep-forest opacity-0 transition-all duration-500 ease-(--ease-leaf) group-hover:translate-y-0 group-hover:opacity-100">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M7 17 17 7M9 7h8v8" /></svg>
        </span>
      </div>
      <div className="mt-4 flex flex-col gap-1 px-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-xl text-deep-forest sm:text-2xl">{name}</h3>
          <p className="mt-1 text-sm text-muted">{category}</p>
        </div>
        <p className="shrink-0 text-sm font-semibold text-deep-forest sm:pt-1">{price === null ? "Tanya harga" : formatIDR(price)}</p>
      </div>
    </Link>
  );
}
