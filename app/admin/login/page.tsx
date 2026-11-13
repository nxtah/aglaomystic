import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Masuk Admin", robots: { index: false } };

async function Gate() {
  if (await getAdmin()) redirect("/admin");
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-4xl">Masuk</h1>
        <p className="mt-1 mb-8 text-sm text-muted">Panel admin Aglaomystic</p>
        <Suspense fallback={null}><Gate /></Suspense>
      </div>
    </main>
  );
}
