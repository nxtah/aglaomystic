"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";
import { getLenis } from "@/components/motion/SmoothScroll";

const nav = [
  { href: "/katalog", label: "Katalog" },
  { href: "/kategori", label: "Kategori" },
  { href: "/artikel", label: "Plant Care" },
  { href: "/layanan", label: "Layanan" },
  { href: "/tentang", label: "Tentang" },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`grid size-9 place-items-center overflow-hidden rounded-full ${light ? "bg-ivory/10" : "bg-deep-forest"}`}>
        <AglaoLeaf variant="red" seed={4} className="h-8 w-auto translate-y-1 rotate-[18deg]" />
      </span>
      <span className={`font-display text-xl font-semibold tracking-[-0.03em] ${light ? "text-ivory" : "text-deep-forest"}`}>Aglaomystic</span>
    </span>
  );
}

export function Header({ announcement }: { announcement?: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) { setPrevPath(pathname); setOpen(false); }

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 240 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", onKey); };
  }, []);

  // Kunci scroll halaman saat menu mobile terbuka.
  useEffect(() => {
    const l = getLenis();
    if (open) { l?.stop(); document.body.style.overflow = "hidden"; }
    else { l?.start(); document.body.style.overflow = ""; }
  }, [open]);

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-(--ease-leaf) sm:px-5 ${hidden && !open ? "-translate-y-[120%]" : ""}`}
      >
        {announcement && (
          <p className={`mx-auto mb-2 max-w-[1280px] truncate rounded-full bg-deep-forest px-4 py-1.5 text-center text-xs text-ivory/90 transition-[opacity,margin,height] duration-300 ${scrolled ? "pointer-events-none -mb-7 opacity-0" : ""}`}>{announcement}</p>
        )}
        <div
          className={`mx-auto flex h-16 max-w-[1280px] items-center justify-between rounded-full pl-3 pr-2 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
            scrolled || open ? "bg-ivory/90 shadow-[0_10px_40px_-18px_rgb(14_42_32/.45)] ring-1 ring-deep-forest/5 backdrop-blur-xl" : "bg-ivory/95 backdrop-blur-md"
          }`}
        >
          <Link href="/" aria-label="Aglaomystic, ke beranda"><Logo /></Link>

          <nav aria-label="Utama" className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active(n.href) ? "page" : undefined}
                className={`relative inline-flex min-h-11 items-center rounded-full px-4 text-[0.95rem] transition-colors ${active(n.href) ? "bg-deep-forest text-ivory" : "text-charcoal hover:bg-soft-sage"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link href="/kontak" className="hidden min-h-12 items-center gap-2 rounded-full bg-blush px-5 text-sm font-semibold text-deep-forest transition-colors hover:bg-blush-soft sm:inline-flex">
              Konsultasi
            </Link>
            <button
              className="inline-flex size-12 items-center justify-center rounded-full bg-deep-forest text-ivory lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              onClick={() => setOpen(!open)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
                <path d={open ? "M6 6l12 12" : "M4 9h16"} className="transition-all duration-300" />
                <path d={open ? "M18 6L6 18" : "M4 15h10"} className="transition-all duration-300" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile: layar penuh, kanopi gelap dengan daun tumbuh dari bawah. */}
      <div
        id="mobile-nav"
        className={`fixed inset-0 z-40 overflow-hidden bg-deep-forest text-ivory transition-[clip-path] duration-700 ease-(--ease-leaf) lg:hidden ${open ? "[clip-path:circle(150%_at_92%_5%)]" : "pointer-events-none [clip-path:circle(0%_at_92%_5%)]"}`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Utama (mobile)" className="relative z-10 flex h-full flex-col justify-between px-6 pb-10 pt-28">
          <ul className="space-y-1">
            {[{ href: "/", label: "Beranda" }, ...nav].map((n, i) => (
              <li key={n.href} className="overflow-hidden">
                <Link
                  href={n.href}
                  aria-current={active(n.href) && n.href !== "/" ? "page" : undefined}
                  className={`block py-1.5 font-display text-5xl font-semibold tracking-[-0.04em] transition-transform duration-700 ease-(--ease-leaf) ${open ? "translate-y-0" : "translate-y-full"} ${pathname === n.href ? "text-blush" : "text-ivory"}`}
                  style={{ transitionDelay: open ? `${120 + i * 50}ms` : "0ms" }}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/kontak" className="relative z-10 inline-flex min-h-14 items-center justify-center rounded-full bg-blush px-6 font-semibold text-deep-forest shadow-[0_16px_40px_-12px_rgb(0_0_0/.6)]">Konsultasi</Link>
        </nav>
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 z-0 flex gap-0 opacity-60">
          <AglaoLeaf variant="silver" seed={11} className={`h-72 w-auto origin-bottom transition-transform delay-200 duration-1000 ease-(--ease-leaf) ${open ? "rotate-[-24deg]" : "rotate-[-24deg] translate-y-full"}`} />
          <AglaoLeaf variant="red" seed={5} className={`-ml-16 h-96 w-auto origin-bottom transition-transform delay-300 duration-1000 ease-(--ease-leaf) ${open ? "rotate-[8deg]" : "rotate-[8deg] translate-y-full"}`} />
        </div>
      </div>
    </>
  );
}
