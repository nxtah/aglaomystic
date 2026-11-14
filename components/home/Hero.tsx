import Image from "next/image";
import Link from "next/link";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";
import { Container } from "@/components/ui/Container";
import hero from "@/public/images/hero-greenhouse.webp";

/**
 * Hero: kanopi gelap, judul besar di kiri, foto greenhouse (aset klien) dalam bingkai
 * berbentuk jendela rumah kaca. Daun prosedural menumpuk di tepi bingkai dan bergerak
 * dengan kedalaman berbeda saat di-scroll.
 */
export function Hero() {
  return (
    <section className="grain relative overflow-hidden rounded-b-[2.5rem] bg-deep-forest text-ivory sm:rounded-b-[4rem]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_40%,rgb(95_148_112/.35),transparent_70%)]" />
      <Container className="relative grid min-h-[min(100svh,940px)] items-center gap-12 pb-16 pt-32 lg:grid-cols-[1.15fr_1fr] lg:gap-6 lg:pb-20 lg:pt-28">
        <div className="intro relative z-10">
          <p style={{ "--i": 0 } as React.CSSProperties} className="inline-flex items-center gap-2 rounded-full bg-ivory/10 px-4 py-2 text-sm text-ivory/85 ring-1 ring-ivory/15">
            <span aria-hidden className="size-2 rounded-full bg-blush" />
            The Art of Rare Aglaonema
          </p>
          <h1 style={{ "--i": 1 } as React.CSSProperties} className="display-xl mt-6 max-w-[11ch] text-[clamp(3.4rem,10vw,7.5rem)] text-ivory">
            Tanaman hias dengan panduan yang jelas.
          </h1>
          <p style={{ "--i": 2 } as React.CSSProperties} className="mt-6 max-w-[40ch] text-lg leading-relaxed text-ivory/75">
            Pilih tanaman, baca cara merawatnya, lalu tanya langsung lewat WhatsApp.
          </p>

          <form style={{ "--i": 3 } as React.CSSProperties} action="/katalog" role="search" className="group/s relative mt-9 w-full max-w-md">
            <label htmlFor="hero-q" className="sr-only">Cari tanaman</label>
            <div className="flex items-center gap-1 rounded-full bg-ivory/[0.08] p-1.5 ring-1 ring-ivory/20 backdrop-blur-md transition-all duration-500 ease-(--ease-leaf) focus-within:bg-ivory focus-within:ring-ivory hover:ring-ivory/40">
              <span aria-hidden className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-deep-forest ring-1 ring-ivory/15">
                <AglaoLeaf variant="red" seed={4} className="h-10 w-auto translate-y-1.5 rotate-[24deg] transition-transform duration-700 ease-(--ease-leaf) group-focus-within/s:rotate-[-8deg]" />
              </span>
              <input id="hero-q" name="q" type="search" placeholder="Cari Aglaonema, Monstera…" className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base text-ivory placeholder:text-ivory/55 focus:outline-none group-focus-within/s:text-charcoal group-focus-within/s:placeholder:text-muted" />
              <button aria-label="Cari" className="grid size-11 shrink-0 place-items-center rounded-full bg-blush text-deep-forest transition-transform duration-300 hover:scale-105 active:scale-95">
                <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></svg>
              </button>
            </div>
          </form>

          <div style={{ "--i": 4 } as React.CSSProperties} className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/katalog" className="inline-flex min-h-11 items-center text-ivory underline decoration-blush decoration-2 underline-offset-[6px] hover:text-blush">Lihat katalog</Link>
            <Link href="/artikel" className="inline-flex min-h-11 items-center text-ivory/75 underline decoration-ivory/30 underline-offset-[6px] hover:text-ivory">Panduan perawatan</Link>
          </div>
        </div>

        {/* Bingkai jendela rumah kaca */}
        <div className="relative mx-auto w-full max-w-[30rem] lg:mr-0">
          <div data-parallax="-0.12" className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2rem] ring-1 ring-ivory/15">
            <Image src={hero} alt="" fill priority placeholder="blur" sizes="(min-width: 1024px) 34vw, 90vw" quality={75} className="intro-image object-cover object-[30%_60%]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-deep-forest/60 via-transparent to-transparent" />
            {/* rangka kaca */}
            <svg aria-hidden viewBox="0 0 100 125" preserveAspectRatio="none" className="absolute inset-0 size-full text-ivory/25" fill="none" stroke="currentColor" strokeWidth="0.4">
              <path d="M50 0V125M0 62H100M14 20Q50 52 86 20" />
            </svg>
          </div>
          <div aria-hidden data-parallax="0.45" className="pointer-events-none absolute -bottom-10 -left-14 sm:-left-20">
            <AglaoLeaf variant="red" seed={9} className="h-64 w-auto -rotate-[32deg] drop-shadow-[0_30px_30px_rgb(0_0_0/.35)] sm:h-80" />
          </div>
          <div aria-hidden data-parallax="0.25" className="pointer-events-none absolute -right-6 -top-6 sm:-right-12">
            <AglaoLeaf variant="silver" seed={14} className="h-40 w-auto rotate-[148deg] drop-shadow-[0_20px_20px_rgb(0_0_0/.3)] sm:h-52" />
          </div>
          <div aria-hidden data-parallax="0.7" className="pointer-events-none absolute -bottom-16 right-2">
            <AglaoLeaf variant="lipstick" seed={3} className="h-44 w-auto rotate-[22deg] drop-shadow-[0_25px_25px_rgb(0_0_0/.35)] sm:h-56" />
          </div>
        </div>
      </Container>

      <a href="#koleksi" aria-label="Gulir ke koleksi" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-ivory/50 lg:flex">
        <span className="h-10 w-px overflow-hidden bg-ivory/15"><span className="block h-1/2 w-full animate-[drip_1.8s_ease-in-out_infinite] bg-blush" /></span>
      </a>
    </section>
  );
}
