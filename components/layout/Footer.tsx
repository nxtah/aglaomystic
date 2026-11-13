import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getPublicSettings } from "@/lib/settings-public";

export async function Footer() {
  const s = await getPublicSettings();
  return (
    <footer className="mt-24 bg-deep-forest text-ivory">
      <Container className="grid gap-10 py-14 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl text-ivory">{s.brandName}</p>
          <p className="mt-3 max-w-xs text-sm text-ivory/70">Tanaman hias pilihan dan konsultasi perawatan.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm text-ivory/80">
          <Link href="/katalog">Katalog</Link>
          <Link href="/artikel">Plant Care</Link>
          <Link href="/layanan">Layanan</Link>
          <Link href="/privasi">Kebijakan Privasi</Link>
        </nav>
        <div className="space-y-2 text-sm text-ivory/80">
          {s.serviceAreaText && <p>{s.serviceAreaText}</p>}
          {s.contactEmail && <p><a href={`mailto:${s.contactEmail}`} className="underline">{s.contactEmail}</a></p>}
          {s.instagramUrl && <p><a href={s.instagramUrl} className="underline" target="_blank" rel="noopener noreferrer">Instagram</a></p>}
          {!s.serviceAreaText && !s.contactEmail && !s.instagramUrl && <p className="text-ivory/60">Info kontak belum diatur.</p>}
        </div>
      </Container>
      <div className="border-t border-ivory/10 py-4 text-center text-xs text-ivory/60">© {s.brandName}</div>
    </footer>
  );
}
