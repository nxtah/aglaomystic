"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

/**
 * Bar progres navigasi real-time: mulai saat link/form internal diklik,
 * maju bertahap selama menunggu, selesai tepat saat URL baru sudah dirender.
 */
function Bar() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [p, setP] = useState(0); // 0 = tersembunyi
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const done = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Selesai ketika rute baru sudah tampil (dideteksi saat render, bukan di effect).
  const key = `${pathname}?${search.toString()}`;
  const [prevKey, setPrevKey] = useState(key);
  if (key !== prevKey) {
    setPrevKey(key);
    if (p > 0) setP(100);
  }
  useEffect(() => {
    if (p !== 100) return;
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    done.current = setTimeout(() => setP(0), 350);
    return () => { if (done.current) clearTimeout(done.current); };
  }, [p]);

  useEffect(() => {
    const start = () => {
      if (done.current) clearTimeout(done.current);
      if (timer.current) clearInterval(timer.current);
      setP(8);
      timer.current = setInterval(() => setP((v) => (v >= 90 ? v : v + (90 - v) * 0.08)), 120);
    };
    const sameOrigin = (url: URL) => url.origin === location.origin && (url.pathname !== location.pathname || url.search !== location.search);
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (sameOrigin(url)) start();
    };
    const onSubmit = (e: SubmitEvent) => {
      const f = e.target as HTMLFormElement;
      if ((f.method || "get").toLowerCase() === "get" && f.action && sameOrigin(new URL(f.action, location.href))) start();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => { document.removeEventListener("click", onClick, true); document.removeEventListener("submit", onSubmit, true); };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div
        className="h-full bg-gradient-to-r from-sage via-forest to-forest shadow-[0_0_8px_var(--color-sage)] transition-[width,opacity] duration-200 ease-out"
        style={{ width: `${p}%`, opacity: p > 0 && p < 100 ? 1 : p === 100 ? 0.6 : 0 }}
      />
    </div>
  );
}

export function NavProgress() {
  return <Suspense fallback={null}><Bar /></Suspense>;
}
