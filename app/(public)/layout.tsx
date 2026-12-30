import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { getPublicSettings } from "@/lib/settings-public";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { announcement } = await getPublicSettings();
  return (
    <>
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ivory focus:px-4 focus:py-2">Lewati ke konten</a>
      <Suspense fallback={null}><Header announcement={announcement} /></Suspense>
      <main id="konten" className="flex-1">{children}</main>
      <Footer />
      <Suspense fallback={null}><SmoothScroll /></Suspense>
      <Suspense fallback={null}><PageViewTracker /></Suspense>
    </>
  );
}
