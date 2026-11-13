import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { NavProgress } from "@/components/motion/NavProgress";

const sans = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const serif = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz", "wdth"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Aglaomystic", template: "%s | Aglaomystic" },
  openGraph: { siteName: "Aglaomystic", locale: "id_ID", type: "website" },
  alternates: { canonical: "./" },
  description: "Tanaman hias pilihan, panduan perawatan, dan layanan konsultasi tanaman di Jabodetabek.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" suppressHydrationWarning className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {/* Tandai JS aktif sebelum konten tampil, untuk animasi reveal tanpa kedip. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <NavProgress />{children}</body>
    </html>
  );
}
