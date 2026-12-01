import { PasswordForm } from "./PasswordForm";
import { requireAdmin } from "@/lib/auth";
import { readSettings } from "@/lib/settings";
import { SettingsForm } from "./SettingsForm";

export const metadata = { title: "Pengaturan | Admin" };

export default async function Pengaturan() {
  await requireAdmin();
  return (<><h1 className="mb-6 text-4xl">Pengaturan</h1><SettingsForm initial={await readSettings()} /><section className="mt-10 max-w-2xl rounded-xl border border-line bg-white p-5"><h2 className="mb-5 text-2xl">Keamanan akun</h2><PasswordForm /></section></>);
}
