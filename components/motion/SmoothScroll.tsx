"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Smooth scroll (Lenis) + efek scroll deklaratif lewat atribut data-*.
 * Halaman tetap server component; cukup beri atribut:
 *   data-parallax="0.2"   bergeser vertikal saat di-scroll (positif = lebih lambat)
 *   data-rotate="12"      berputar pelan saat di-scroll
 *   data-lines            judul naik per kata dari balik masker saat masuk layar
 *   data-zoom             gambar membesar → normal & terbuka dari masker
 *   data-draw-scope       semua path [data-draw] di dalamnya tergambar mengikuti scroll
 *   data-hscroll          (desktop) section di-pin, isi [data-track] bergeser horizontal
 * Semua dimatikan bila pengguna memilih "kurangi gerakan".
 */
let lenis: Lenis | null = null;

function splitWords(el: HTMLElement) {
  if (el.dataset.split || el.childElementCount > 0) return;
  const text = el.textContent ?? "";
  el.setAttribute("aria-label", text);
  el.dataset.split = "1";
  el.innerHTML = text
    .split(/(\s+)/)
    .map((part, i) => (/^\s+$/.test(part) ? part : `<span class="w" aria-hidden="true"><span style="--w:${i / 2}">${part.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)}</span></span>`))
    .join("");
}

function initEffects(): () => void {
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
      const s = parseFloat(el.dataset.parallax || "0.2");
      gsap.fromTo(el, { yPercent: -s * 50 }, { yPercent: s * 50, ease: "none", scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    gsap.utils.toArray<HTMLElement>("[data-rotate]").forEach((el) => {
      const d = parseFloat(el.dataset.rotate || "10");
      gsap.fromTo(el, { rotate: -d }, { rotate: d, ease: "none", scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
      gsap.fromTo(el, { clipPath: "inset(12% 10% 12% 10% round 2rem)", scale: 1.12 }, { clipPath: "inset(0% 0% 0% 0% round 2rem)", scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: true } });
    });
    gsap.utils.toArray<HTMLElement>("[data-draw-scope]").forEach((scope) => {
      const paths = scope.querySelectorAll<SVGPathElement>("[data-draw]");
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.to(paths, { strokeDashoffset: 0, ease: "none", stagger: 0.05, scrollTrigger: { trigger: scope, start: "top 85%", end: "bottom 40%", scrub: true } });
    });
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      gsap.utils.toArray<HTMLElement>("[data-hscroll]").forEach((sec) => {
        const track = sec.querySelector<HTMLElement>("[data-track]");
        if (!track) return;
        const dist = () => Math.max(0, track.scrollWidth - sec.clientWidth);
        gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: true, invalidateOnRefresh: true } });
      });
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll<HTMLElement>("[data-lines]").forEach((el) => { splitWords(el); io.observe(el); });

  // Gambar/font termuat setelah init dapat menggeser posisi trigger.
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);
  document.fonts?.ready.then(refresh);
  return () => { ctx.revert(); io.disconnect(); window.removeEventListener("load", refresh); };
}

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll("[data-lines]").forEach((el) => el.classList.add("is-in"));
      return;
    }
    lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -96 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll("[data-lines]").forEach((el) => el.classList.add("is-in"));
      return;
    }
    if (!location.hash) lenis?.scrollTo(0, { immediate: true });
    // Tunggu DOM rute baru terpasang.
    let cleanup = () => {};
    const id = requestAnimationFrame(() => { cleanup = initEffects(); ScrollTrigger.refresh(); });
    return () => { cancelAnimationFrame(id); cleanup(); };
  }, [pathname]);

  return null;
}

export const getLenis = () => lenis;
