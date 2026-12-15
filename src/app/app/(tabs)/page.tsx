import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, card, Icon, Tunas } from "@/components/ui";

export default async function HariIni() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profil } = await supabase.from("profiles").select("nama").eq("id", user!.id).single();
  const { data: rs } = await supabase.rpc("ringkasan_hari");
  const h = (Array.isArray(rs) ? rs[0] : rs) as { kartu: number; soal: number; target_kartu: number; target_soal: number; streak: number; hari_ini_tercapai: boolean } | null;
  const bar = (label: string, n: number, t: number) => (
    <div className="flex flex-col gap-gutter-xs">
      <div className="flex justify-between font-label text-label-md">
        <span>{label}</span>
        <span className="tabular-nums">{Math.min(n, t)} / {t}</span>
      </div>
      <div
        className="h-3.5 w-full overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container"
        role="progressbar" aria-label={label} aria-valuenow={Math.min(n, t)} aria-valuemin={0} aria-valuemax={t}
      >
        <div className="h-full origin-left animate-isi rounded-full bg-leaf" style={{ width: `${t ? Math.min(100, Math.round((n / t) * 100)) : 100}%` }} />
      </div>
    </div>
  );
  return (
    <>
      <header className="flex items-center gap-gutter-md">
        <Tunas className="shrink-0 text-[56px]" />
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg">Halo, {profil?.nama}</h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Siap latihan hari ini?</p>
        </div>
      </header>
      {h && (
        <section aria-label="Target hari ini" className={`${card} flex animate-muncul flex-col gap-gutter-md`}>
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md">Target hari ini</h2>
            <span className="inline-flex items-center gap-gutter-xs rounded-full border-2 border-b-4 border-sun-shade bg-sun px-gutter-md py-gutter-xs font-label text-label-md tabular-nums text-on-sun">
              <Icon name="local_fire" className={`text-[18px] ${h.streak > 0 ? "animate-denyut" : ""}`} /> {h.streak} hari
            </span>
          </div>
          {bar("Kartu", h.kartu, h.target_kartu)}
          {bar("Soal", h.soal, h.target_soal)}
          {h.hari_ini_tercapai && <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Target hari ini tercapai.</p>}
        </section>
      )}
      <section className={`${card} flex animate-muncul flex-col gap-gutter-md`} style={{ animationDelay: "120ms" }}>
        <div className="flex items-center gap-gutter-md">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-light-primary-container text-light-primary dark:bg-dark-primary-container dark:text-dark-primary">
            <Icon name="today" className="text-[24px]" />
          </span>
          <h2 className="font-title text-title-md">Sesi harian</h2>
        </div>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">10 soal campuran, termasuk yang sering kamu salah.</p>
        <Link href="/app/harian" className={btnPrimary}>
          <Icon name="play_arrow" className="text-[20px]" /> Mulai sesi
        </Link>
      </section>
      <section className={`${card} flex animate-muncul flex-col gap-gutter-md`} style={{ animationDelay: "200ms" }}>
        <div className="flex items-center gap-gutter-md">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-light-primary-container text-light-primary dark:bg-dark-primary-container dark:text-dark-primary">
            <Icon name="menu_book" className="text-[24px]" />
          </span>
          <h2 className="font-title text-title-md">Latihan soal</h2>
        </div>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih paket dan kerjakan soalnya satu per satu.</p>
        <Link href="/app/paket" className={btnPrimary}>
          <Icon name="play_arrow" className="text-[20px]" /> Pilih paket
        </Link>
      </section>
      <section className={`${card} flex animate-muncul flex-col gap-gutter-md`} style={{ animationDelay: "280ms" }}>
        <div className="flex items-center gap-gutter-md">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-light-primary-container text-light-primary dark:bg-dark-primary-container dark:text-dark-primary">
            <Icon name="translate" className="text-[24px]" />
          </span>
          <h2 className="font-title text-title-md">Kartu istilah</h2>
        </div>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Hafalkan istilah dari soal, jadwalnya diatur otomatis.</p>
        <Link href="/app/kartu" className={btnPrimary}>
          <Icon name="play_arrow" className="text-[20px]" /> Mulai kartu
        </Link>
      </section>
    </>
  );
}
