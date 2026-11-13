import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import hero from "@/public/images/hero-greenhouse.webp";

/**
 * Hero dengan foto greenhouse sebagai background (aset klien, tidak di-generate ulang).
 * Teks, tagline, pencarian, dan ikon adalah HTML. Focal point diatur per breakpoint.
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-deep-forest text-ivory">
      <Image
        src={hero}
        alt=""
        fill
        priority
        placeholder="blur"
        sizes="100vw"
        quality={75}
        className="intro-image -z-10 object-cover object-[22%_70%] sm:object-[40%_55%] lg:object-center"
      />
      {/* Overlay: mobile gelap dari atas (teks di atas), desktop gelap dari kiri (teks di kiri). */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-deep-forest/90 via-deep-forest/70 to-deep-forest/30 md:bg-gradient-to-r md:from-deep-forest/85 md:via-deep-forest/55 md:to-deep-forest/10" />

      <Container className="intro flex min-h-[560px] flex-col justify-center py-16 sm:min-h-[600px] lg:min-h-[680px] lg:py-24">
        <p style={{ "--i": 0 } as React.CSSProperties} className="font-serif text-lg italic text-ivory/85 sm:text-xl">The Art of Rare Aglaonema</p>
        <h1 style={{ "--i": 1 } as React.CSSProperties} className="mt-4 max-w-[14ch] text-5xl text-ivory sm:text-6xl lg:text-7xl">Tanaman hias dengan panduan yang jelas.</h1>
        <p style={{ "--i": 2 } as React.CSSProperties} className="mt-6 max-w-[44ch] leading-relaxed text-ivory/85">Pilih tanaman, baca cara merawatnya, lalu tanya langsung lewat WhatsApp.</p>

        <form style={{ "--i": 3 } as React.CSSProperties} action="/katalog" role="search" className="mt-8 flex w-full max-w-md items-center rounded-full bg-ivory/95 p-1.5 shadow-lg shadow-deep-forest/20 focus-within:ring-2 focus-within:ring-ivory">
          <label htmlFor="hero-q" className="sr-only">Cari tanaman</label>
          <svg aria-hidden viewBox="0 0 24 24" className="ml-3 size-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input id="hero-q" name="q" type="search" placeholder="Cari Aglaonema…" className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base text-charcoal placeholder:text-muted focus:outline-none" />
          <button className="min-h-11 shrink-0 rounded-full bg-forest px-5 text-sm font-medium text-ivory hover:bg-deep-forest">Cari</button>
        </form>

        <div style={{ "--i": 4 } as React.CSSProperties} className="mt-6 flex flex-wrap gap-3">
          <Button href="/katalog" className="bg-ivory text-deep-forest hover:bg-soft-sage">Lihat katalog</Button>
          <Button href="/artikel" variant="ghost" className="text-ivory hover:bg-ivory/10">Panduan perawatan</Button>
        </div>
      </Container>
    </section>
  );
}
