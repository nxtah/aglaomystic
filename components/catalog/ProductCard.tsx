import { FadeImage as Image } from "@/components/motion/FadeImage";
import Link from "next/link";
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

export function ProductCard({ slug, name, category, price, available, imageUrl, imageAlt, placeholder }: Props) {
  return (
    <Link href={`/katalog/${slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-soft-sage">
        {imageUrl ? (
          <Image src={imageUrl} alt={imageAlt || name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none" />
        ) : (
          <div className="flex size-full items-center justify-center p-4 text-center text-xs text-muted">Foto produk belum tersedia</div>
        )}
        {placeholder && <span className="absolute left-0 top-3 bg-ivory px-2 py-1 text-xs text-muted">Contoh tampilan</span>}
        {!available && <span className="absolute bottom-0 right-0 bg-deep-forest px-3 py-1.5 text-xs text-ivory">Stok habis</span>}
      </div>
      <h3 className="mt-3 text-2xl text-forest group-hover:underline group-hover:underline-offset-4">{name}</h3>
      <div className="mt-1.5 flex items-baseline justify-between gap-3 border-t border-line pt-2 text-sm">
        <span className="font-serif italic text-muted">{category}</span>
        <span>{price === null ? "Tanya harga" : formatIDR(price)}</span>
      </div>
    </Link>
  );
}
