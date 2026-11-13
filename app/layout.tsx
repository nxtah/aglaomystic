import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { NavProgress } from "@/components/motion/NavProgress";

const sans = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const serif = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz"] });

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
