import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { cardTap, Chip, Icon, muted } from "@/components/ui";
import ThemeToggle from "@/components/theme-toggle";
import { HARGA, MASA_AKTIF, waAdmin } from "@/lib/harga";
import Terkunci from "./terkunci";

type Paket = { id: string; judul: string; gratis: boolean; questions: { count: number }[]; sectors: { nama: string } | null };

const tglId = (iso: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));

export const metadata = { title: "Paket soal" };

export default async function PaketPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: paketRows }, { data: profil }, { data: riwayat }, { data: berjalan }] = await Promise.all([
    supabase.from("packages").select("id, judul, gratis, questions(count), sectors(nama)").order("urutan"),
    supabase.from("profiles").select("role, aktif_sampai").eq("id", user!.id).single(),
    // X.05: skor latihan terakhir per paket. RLS membatasi ke milik sendiri.
    supabase.from("attempts").select("package_id, skor").eq("mode", "latihan").not("selesai", "is", null).order("selesai", { ascending: false }),
    supabase.from("attempts").select("package_id, answers(count)").eq("mode", "latihan").is("selesai", null).order("mulai", { ascending: false }),
  ]);

  // A06.05: paket berbayar terkunci bila masa aktif habis. Penjaga sebenarnya di RLS/start_attempt.
  const admin = profil?.role === "admin";
  const aktif = !!profil?.aktif_sampai && new Date(profil.aktif_sampai) > new Date();
  const berbayarOk = admin || aktif;

  const paket = ((paketRows ?? []) as unknown as Paket[]).map((p) => ({ ...p, n: p.questions?.[0]?.count ?? 0 }));
  const terakhir = new Map<string, number>();
  for (const r of riwayat ?? []) if (!terakhir.has(r.package_id) && r.skor != null) terakhir.set(r.package_id, r.skor);
  const sedang = new Map<string, number>();
  for (const b of (berjalan ?? []) as unknown as { package_id: string; answers: { count: number }[] }[])
    if (!sedang.has(b.package_id)) sedang.set(b.package_id, b.answers?.[0]?.count ?? 0);

  // Satu kartu disorot: latihan yang berjalan, kalau tidak ada paket terbuka pertama yang belum dicoba.
  const terbuka = paket.filter((p) => (p.gratis || berbayarOk) && p.n > 0);
  const sorot = terbuka.find((p) => sedang.has(p.id))?.id ?? terbuka.find((p) => !terakhir.has(p.id))?.id;

  const sektor = paket[0]?.sectors?.nama;
  const info = [`${paket.length} paket`, !admin && profil?.aktif_sampai ? `${aktif ? "aktif s/d" : "habis"} ${tglId(profil.aktif_sampai)}` : null].filter(Boolean).join(" · ");

  return (
    <>
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg">Paket soal</h1>
          <p className={`text-body-md ${muted}`}>{sektor && <><span lang="ja">{sektor}</span> · </>}{info}</p>
        </div>
        <ThemeToggle />
      </header>
      <div className="flex flex-col gap-gutter-md">
        {paket.length === 0 && <p className={`text-body-md ${muted}`}>Belum ada paket.</p>}
        {paket.map((p) => {
          if (!p.gratis && !berbayarOk)
            return (
              <Terkunci key={p.id} judul={p.judul} n={p.n} habis={profil?.aktif_sampai ? tglId(profil.aktif_sampai) : null}
                harga={HARGA} masa={MASA_AKTIF} wa={waAdmin(`Halo admin, saya mau mengaktifkan akun SSW Trainer.`)} />
            );
          const jalan = sedang.get(p.id);
          const skor = terakhir.get(p.id);
          const nilai = jalan ?? skor;
          const persen = nilai !== undefined && p.n ? Math.round((nilai / p.n) * 100) : null;
          return (
            <Link key={p.id} href={`/app/paket/${p.id}`}
              className={`${cardTap} flex-col gap-gutter-sm ${sorot === p.id ? "!border-light-primary dark:!border-dark-primary" : ""}`}>
              <span className="flex items-start justify-between gap-gutter-sm">
                <span className="font-title text-title-md">{p.judul}</span>
                {jalan !== undefined ? <Chip tone="warn">Sedang</Chip>
                  : skor !== undefined ? <Chip tone="ok"><Icon name="check" className="text-[14px]" /> {skor}/{p.n}</Chip>
                  : <Chip>Belum</Chip>}
              </span>
              {persen !== null && (
                <span role="progressbar" aria-label={jalan !== undefined ? "Kemajuan latihan" : "Skor latihan terakhir"} aria-valuenow={persen} aria-valuemin={0} aria-valuemax={100}
                  className="h-2 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container">
                  <span className="block h-full rounded-full bg-light-primary dark:bg-dark-primary" style={{ width: `${persen}%` }} />
                </span>
              )}
              <span className={`font-label text-label-sm tabular-nums ${muted}`}>
                {[`${p.n} soal`, p.gratis && "Gratis", jalan !== undefined ? `${jalan} terjawab` : skor !== undefined ? `skor terakhir ${persen}%` : null, sorot === p.id && jalan === undefined ? "Disarankan" : null].filter(Boolean).join(" · ")}
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
