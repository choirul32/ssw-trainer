import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { btnSecondary, card, cardTap, Chip, Icon, type IconName, inputCls, muted, Screen } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import ThemeToggle from "@/components/theme-toggle";
import { aturMasaAktif, resetPassword, resetPerangkat } from "./actions";
import { BuatAkun } from "./buat-akun";

type Siswa = { id: string; username: string; nama: string; no_wa: string | null; aktif_sampai: string | null; sesi_aktif: boolean; ganti_7h: number };
const tgl = (d: string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
const inisial = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

const MENU: { href: string; ikon: IconName; judul: string; ket: string }[] = [
  { href: "/admin/impor", ikon: "upload", judul: "Impor soal", ket: "JSON / CSV, masuk sebagai draft" },
  { href: "/admin/impor-istilah", ikon: "menu_book", judul: "Impor istilah", ket: "Kosakata untuk kartu hafalan" },
  { href: "/admin/review", ikon: "check_circle", judul: "Review & terbit", ket: "Setujui soal, terbitkan paket" },
  { href: "/admin/laporan", ikon: "flag", judul: "Laporan soal", ket: "Soal yang dilaporkan siswa" },
];

export default async function Admin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  if (me?.role !== "admin") redirect("/app");
  const { data } = await supabase.rpc("admin_daftar_siswa");
  const siswa = (data ?? []) as Siswa[];
  const nAktif = siswa.filter((s) => s.aktif_sampai && new Date(s.aktif_sampai) > new Date()).length;

  return (
    <Screen>
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg">Admin</h1>
          <p className={`text-body-md ${muted}`}>Kelola siswa dan konten soal</p>
        </div>
        <ThemeToggle />
      </header>

      <nav aria-label="Menu admin" className="flex flex-col gap-gutter-md">
        {MENU.map((m) => (
          <Link key={m.href} href={m.href} className={`${cardTap} items-center gap-gutter-md`}>
            <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-md bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container">
              <Icon name={m.ikon} className="text-[24px]" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-title text-title-md">{m.judul}</span>
              <span className={`text-body-md ${muted}`}>{m.ket}</span>
            </span>
            <Icon name="arrow_forward" className={`text-[20px] ${muted}`} />
          </Link>
        ))}
      </nav>

      <section aria-labelledby="akun-baru" className={`${card} flex flex-col gap-gutter-md`}>
        <h2 id="akun-baru" className="flex items-center gap-gutter-sm font-title text-title-md">
          <Icon name="person_add" className="text-[22px] text-light-primary dark:text-dark-primary" /> Akun baru
        </h2>
        <BuatAkun />
      </section>

      <section aria-labelledby="daftar-siswa" className="flex flex-col gap-gutter-md">
        <div className="flex items-baseline justify-between gap-gutter-md">
          <h2 id="daftar-siswa" className="flex items-center gap-gutter-sm font-title text-title-md">
            <Icon name="group" className="text-[22px] text-light-primary dark:text-dark-primary" /> Siswa
          </h2>
          <span className={`font-label text-label-sm tabular-nums ${muted}`}>{nAktif} aktif dari {siswa.length}</span>
        </div>
        {siswa.length === 0 && <p className={`text-body-md ${muted}`}>Belum ada siswa. Buat akun di atas.</p>}
        {siswa.map((s) => {
          const aktif = s.aktif_sampai && new Date(s.aktif_sampai) > new Date();
          return (
            <article key={s.id} className={`${card} flex flex-col gap-gutter-md`}>
              <div className="flex items-center gap-gutter-md">
                <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-light-primary-container font-title text-title-md text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container">
                  {inisial(s.nama)}
                </span>
                <div className="flex min-w-0 flex-col">
                  <p className="truncate font-title text-title-md">{s.nama}</p>
                  <p className={`truncate text-body-md ${muted}`}>{s.username}{s.no_wa ? ` · ${s.no_wa}` : ""}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-gutter-xs">
                <Chip tone={aktif ? "ok" : "bahaya"}>{aktif ? `Aktif s.d. ${tgl(s.aktif_sampai!)}` : "Tidak aktif"}</Chip>
                <Chip>{s.sesi_aktif ? "Sedang login" : "Tidak login"}</Chip>
                {s.ganti_7h > 0 && <Chip tone="warn">Ganti perangkat {s.ganti_7h}× / 7 hari</Chip>}
              </div>
              <details className="group">
                <summary className="flex min-h-touch-min cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden justify-between font-label text-label-md text-light-primary dark:text-dark-primary">
                  Kelola akun
                  <Icon name="arrow_forward" className="text-[20px] transition-transform group-open:rotate-90" />
                </summary>
                <div className="flex flex-col gap-gutter-md pt-gutter-sm">
                  <form action={aturMasaAktif} className="flex flex-col gap-gutter-xs">
                    <input type="hidden" name="id" value={s.id} />
                    <label htmlFor={`hari-${s.id}`} className="font-label text-label-sm">Tambah masa aktif (hari, 0 = nonaktifkan)</label>
                    <div className="flex gap-gutter-sm">
                      <input id={`hari-${s.id}`} name="hari" type="number" inputMode="numeric" min={0} defaultValue={30} className={inputCls} />
                      <SubmitButton className={btnSecondary} pendingLabel="Menyimpan…">Atur</SubmitButton>
                    </div>
                  </form>
                  <form action={resetPassword} className="flex flex-col gap-gutter-xs">
                    <input type="hidden" name="id" value={s.id} />
                    <label htmlFor={`pw-${s.id}`} className="font-label text-label-sm">Password baru (min. 8)</label>
                    <div className="flex gap-gutter-sm">
                      <input id={`pw-${s.id}`} name="password" minLength={8} required autoComplete="new-password" className={inputCls} />
                      <SubmitButton className={btnSecondary} pendingLabel="Mereset…">Reset</SubmitButton>
                    </div>
                  </form>
                  <form action={resetPerangkat}>
                    <input type="hidden" name="id" value={s.id} />
                    <SubmitButton className={btnSecondary} pendingLabel="Mereset…">Reset perangkat (keluarkan sesi)</SubmitButton>
                  </form>
                </div>
              </details>
            </article>
          );
        })}
      </section>
    </Screen>
  );
}
