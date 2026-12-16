import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { btnSecondary, card, inputCls, Screen } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { aturMasaAktif, resetPassword, resetPerangkat } from "./actions";
import { BuatAkun } from "./buat-akun";

type Siswa = { id: string; username: string; nama: string; no_wa: string | null; aktif_sampai: string | null; sesi_aktif: boolean; ganti_7h: number };
const tgl = (d: string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

export default async function Admin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  if (me?.role !== "admin") redirect("/app");
  const { data } = await supabase.rpc("admin_daftar_siswa");
  const siswa = (data ?? []) as Siswa[];

  return (
    <Screen>
      <h1 className="font-headline text-headline-lg">Admin</h1>
      <Link href="/admin/impor" className={btnSecondary}>Impor soal</Link>
      <Link href="/admin/impor-istilah" className={btnSecondary}>Impor istilah</Link>
      <Link href="/admin/review" className={btnSecondary}>Review &amp; terbit soal</Link>
      <section className={card}>
        <h2 className="mb-gutter-md font-title text-title-lg">Akun baru</h2>
        <BuatAkun />
      </section>
      <h2 className="font-title text-title-lg">Siswa ({siswa.length})</h2>
      {siswa.map((s) => {
        const aktif = s.aktif_sampai && new Date(s.aktif_sampai) > new Date();
        return (
          <section key={s.id} className={`${card} flex flex-col gap-gutter-md`}>
            <div>
              <p className="font-title text-title-lg">{s.nama}</p>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {s.username}{s.no_wa ? ` · ${s.no_wa}` : ""}
              </p>
              <p className="text-body-md">
                {aktif ? `Aktif sampai ${tgl(s.aktif_sampai!)}` : "Tidak aktif"} · {s.sesi_aktif ? "sedang login" : "tidak login"}
                {s.ganti_7h > 0 ? ` · ganti perangkat ${s.ganti_7h}× / 7 hari` : ""}
              </p>
            </div>
            <form action={aturMasaAktif} className="flex gap-gutter-sm">
              <input type="hidden" name="id" value={s.id} />
              <input name="hari" type="number" min={0} defaultValue={30} aria-label="Tambah hari (0 = nonaktifkan)" className={inputCls} />
              <SubmitButton className={btnSecondary} pendingLabel="Menyimpan…">Atur</SubmitButton>
            </form>
            <form action={resetPerangkat}>
              <input type="hidden" name="id" value={s.id} />
              <SubmitButton className={btnSecondary} pendingLabel="Mereset…">Reset perangkat</SubmitButton>
            </form>
            <form action={resetPassword} className="flex gap-gutter-sm">
              <input type="hidden" name="id" value={s.id} />
              <input name="password" aria-label="Password baru" placeholder="Password baru" minLength={8} required className={inputCls} />
              <SubmitButton className={btnSecondary} pendingLabel="Mereset…">Reset</SubmitButton>
            </form>
          </section>
        );
      })}
    </Screen>
  );
}
