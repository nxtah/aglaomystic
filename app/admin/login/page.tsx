import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";

export const metadata = { title: "Masuk Admin", robots: { index: false } };

async function Gate() {
  if (await getAdmin()) redirect("/admin");
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-ivory lg:grid-cols-2">
      <div aria-hidden className="grain relative hidden min-h-screen overflow-hidden bg-deep-forest lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_60%,rgb(95_148_112/.35),transparent_70%)]" />
        <AglaoLeaf variant="silver" seed={11} className="absolute bottom-[-8%] left-[8%] h-[70%] w-auto -rotate-[24deg]" />
        <AglaoLeaf variant="red" seed={5} className="absolute bottom-[-6%] left-[34%] h-[85%] w-auto rotate-[6deg]" />
        <AglaoLeaf variant="emerald" seed={21} className="absolute bottom-[-10%] right-[4%] h-[62%] w-auto rotate-[30deg]" />
        <p className="display-xl absolute left-10 top-10 text-6xl text-ivory">Aglaomystic</p>
      </div>
      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <h1 className="text-5xl text-deep-forest">Masuk</h1>
          <p className="mb-8 mt-2 text-muted">Panel admin Aglaomystic</p>
          <Suspense fallback={null}><Gate /></Suspense>
        </div>
      </div>
    </main>
  );
}
