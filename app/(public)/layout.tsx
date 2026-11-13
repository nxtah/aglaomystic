import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import { getPublicSettings } from "@/lib/settings-public";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { announcement } = await getPublicSettings();
  return (
    <>
      {announcement && <p className="bg-forest px-4 py-2 text-center text-sm text-ivory">{announcement}</p>}
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Lewati ke konten</a>
      <Header />
      <main id="konten" className="flex-1">{children}</main>
      <Footer />
      <PageViewTracker />
    </>
  );
}
