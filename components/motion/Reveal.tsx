"use client";

import { useEffect, useRef } from "react";

/**
 * Muncul halus saat masuk viewport (sekali). `index` memberi jeda bertingkat kecil.
 * Tanpa JS / reduced motion: konten tetap terlihat.
 */
export function Reveal({ children, index = 0, className = "", as: Tag = "div" }: { children: React.ReactNode; index?: number; className?: string; as?: "div" | "li" | "section" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { el.dataset.reveal = "in"; return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.dataset.reveal = "in"; io.disconnect(); }
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    // @ts-expect-error ref generik untuk beberapa tag
    <Tag ref={ref} data-reveal="out" className={className} style={{ "--i": Math.min(index, 8) } as React.CSSProperties}>{children}</Tag>
  );
}
