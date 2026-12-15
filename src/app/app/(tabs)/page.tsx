import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, card, Icon } from "@/components/ui";

export default async function HariIni() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profil } = await supabase.from("profiles").select("nama").eq("id", user!.id).single();
  return (
    <>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg">Halo, {profil?.nama}</h1>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Siap latihan hari ini?</p>
      </header>
      <section className={`${card} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Latihan soal</h2>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih paket dan kerjakan soalnya satu per satu.</p>
        <Link href="/app/paket" className={btnPrimary}>
          <Icon name="play_arrow" className="text-[20px]" /> Pilih paket
        </Link>
      </section>
      <section className={`${card} flex flex-col gap-gutter-md`}>
        <h2 className="font-title text-title-md">Kartu istilah</h2>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Hafalkan istilah dari soal, jadwalnya diatur otomatis.</p>
        <Link href="/app/kartu" className={btnPrimary}>
          <Icon name="play_arrow" className="text-[20px]" /> Mulai kartu
        </Link>
      </section>
    </>
  );
}
