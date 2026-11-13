import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";
import { getPublicSettings } from "@/lib/settings-public";

const explore = [
  ["/katalog", "Katalog"],
  ["/kategori", "Kategori"],
  ["/artikel", "Plant Care"],
  ["/layanan", "Layanan"],
  ["/tentang", "Tentang kami"],
] as const;

export async function Footer() {
  const s = await getPublicSettings();
  const year = 2026;
  return (
    <footer className="grain relative mt-28 overflow-hidden rounded-t-[2.5rem] bg-deep-forest text-ivory sm:rounded-t-[4rem]">
      {/* Daun garis yang tergambar mengikuti scroll */}
      <div aria-hidden data-draw-scope className="pointer-events-none absolute -right-16 top-10 hidden text-sage/50 md:block">
        <AglaoLeaf variant="outline" seed={8} className="h-[30rem] w-auto rotate-[-28deg]" />
      </div>
      <div aria-hidden data-draw-scope className="pointer-events-none absolute -left-20 bottom-24 hidden text-sage/30 lg:block">
        <AglaoLeaf variant="outline" seed={2} className="h-80 w-auto rotate-[34deg]" />
      </div>

      <Container className="relative pt-20 sm:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 data-lines className="max-w-[16ch] text-4xl text-ivory sm:text-6xl">Bingung pilih tanaman? Ngobrol dulu dengan kami.</h2>
            <p className="mt-5 max-w-[46ch] text-ivory/70">Ceritakan kondisi ruanganmu. Kami bantu pilih Aglaonema yang cocok dan cara merawatnya.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/kontak" className="inline-flex min-h-12 items-center rounded-full bg-blush px-6 font-semibold text-deep-forest transition-colors hover:bg-blush-soft">Mulai konsultasi</Link>
              <Link href="/katalog" className="inline-flex min-h-12 items-center rounded-full px-6 text-ivory ring-1 ring-ivory/25 transition-colors hover:bg-ivory/10">Lihat katalog</Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm">
            <nav aria-label="Footer">
              <p className="text-ivory/50">Jelajahi</p>
              <ul className="mt-4 space-y-1">
                {explore.map(([href, label]) => (
                  <li key={href}><Link href={href} className="inline-flex min-h-10 items-center text-base text-ivory/85 transition-colors hover:text-blush">{label}</Link></li>
                ))}
              </ul>
            </nav>
            <div>
              <p className="text-ivory/50">Hubungi</p>
              <ul className="mt-4 space-y-3 text-base text-ivory/85">
                {s.serviceAreaText && <li>{s.serviceAreaText}</li>}
                {s.contactEmail && <li><a href={`mailto:${s.contactEmail}`} className="break-all hover:text-blush">{s.contactEmail}</a></li>}
                {s.instagramUrl && <li><a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-blush">Instagram</a></li>}
                <li><Link href="/kontak" className="hover:text-blush">Form kontak</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </Container>

      {/* Wordmark raksasa, terpotong di tepi bawah seperti tanah tempat daun tumbuh. */}
      <div aria-hidden className="relative mt-20 select-none overflow-hidden">
        <p data-parallax="-0.15" className="display-xl whitespace-nowrap px-4 text-center text-[21vw] text-ivory/[0.07]">Aglaomystic</p>
        <div className="absolute inset-x-0 bottom-0 flex justify-center gap-0">
          <AglaoLeaf variant="emerald" seed={21} className="h-40 w-auto origin-bottom -rotate-[30deg] translate-y-10 sm:h-56" />
          <AglaoLeaf variant="red" seed={13} className="-ml-10 h-52 w-auto origin-bottom translate-y-8 sm:h-72" />
          <AglaoLeaf variant="silver" seed={17} className="-ml-10 h-44 w-auto origin-bottom rotate-[26deg] translate-y-10 sm:h-60" />
        </div>
      </div>

      <div className="relative border-t border-ivory/10">
        <Container className="flex flex-col items-start justify-between gap-3 py-6 text-sm text-ivory/55 sm:flex-row sm:items-center">
          <p>© {year} {s.brandName}. Tanaman hias & konsultasi di Jabodetabek.</p>
          <Link href="/privasi" className="hover:text-ivory">Kebijakan privasi</Link>
        </Container>
      </div>
    </footer>
  );
}
