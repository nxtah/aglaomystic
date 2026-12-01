import Image from "next/image";
import { AglaoLeaf, type LeafVariant } from "@/components/botanic/AglaoLeaf";

const variants: LeafVariant[] = ["red", "silver", "emerald", "lipstick"];

/** Foto produk/artikel. Tanpa foto: ilustrasi daun, sama seperti kartu di katalog. */
export function Thumb({ src, seed, className = "size-12 rounded-2xl", sizes = "64px" }: { src?: string | null; seed: number; className?: string; sizes?: string }) {
  return (
    <span aria-hidden className={`relative block shrink-0 overflow-hidden bg-soft-sage ${className}`}>
      {src ? <Image src={src} alt="" fill sizes={sizes} className="object-cover" />
        : <AglaoLeaf variant={variants[seed % 4]} seed={seed + 1000 /* id SVG unik, tidak bentrok dengan daun dekorasi di menu */} className="absolute bottom-[-6%] left-1/2 h-[95%] w-auto -translate-x-1/2 rotate-[-8deg]" />}
    </span>
  );
}
