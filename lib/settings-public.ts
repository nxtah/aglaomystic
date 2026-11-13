import { cacheLife, cacheTag } from "next/cache";
import { readSettings } from "@/lib/settings";

// Hanya field publik. whatsappNumber tidak diekspos ke klien dari sini.
export async function getPublicSettings() {
  "use cache";
  cacheTag("settings");
  cacheLife("minutes");
  const s = await readSettings();
  return { brandName: s.brandName || "Aglaomystic", contactEmail: s.contactEmail, instagramUrl: s.instagramUrl, serviceAreaText: s.serviceAreaText, announcement: s.announcement };
}
