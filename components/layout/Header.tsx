"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

const nav = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/kategori", label: "Kategori" },
  { href: "/artikel", label: "Plant Care" },
  { href: "/layanan", label: "Layanan" },
  { href: "/tentang", label: "Tentang Kami" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const link = (href: string) =>
    `inline-flex min-h-11 items-center text-sm transition-colors hover:text-forest ${pathname === href ? "text-forest font-medium underline underline-offset-8" : "text-charcoal"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="font-serif text-2xl font-semibold text-forest">Aglaomystic</Link>
        <nav aria-label="Utama" className="hidden items-center gap-8 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={link(n.href)} aria-current={pathname === n.href ? "page" : undefined}>{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button href="/kontak" className="hidden sm:inline-flex">Konsultasi</Button>
          <button
            className="inline-flex size-11 items-center justify-center rounded-lg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen(!open)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </Container>
      {open && (
        <nav id="mobile-nav" aria-label="Utama (mobile)" className="border-t border-line bg-ivory lg:hidden">
          <Container className="flex flex-col py-2">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center py-3 text-base" aria-current={pathname === n.href ? "page" : undefined}>{n.label}</Link>
            ))}
            <Button href="/kontak" className="my-3">Konsultasi</Button>
          </Container>
        </nav>
      )}
    </header>
  );
}
