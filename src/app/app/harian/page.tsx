import Link from "next/link";
import { btnPrimary, card } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { muatBabak } from "./muat";
import SesiHarian from "./sesi";

export const metadata = { title: "Sesi harian" };

export default async function HarianPage() {
  const m = await muatBabak(await createClient());
  if ("babak" in m) return <SesiHarian awal={m.babak} />;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg">
      <section className={`${card} flex flex-col gap-gutter-md`}>
        <h1 className="font-headline text-headline-md">Sesi harian</h1>
        <p className="text-body-md">{m.pesan}</p>
        <Link href="/app" className={btnPrimary}>Kembali ke beranda</Link>
      </section>
    </main>
  );
}
