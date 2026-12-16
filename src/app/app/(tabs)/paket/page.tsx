import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Icon } from "@/components/ui";
import ThemeToggle from "@/components/theme-toggle";

export default async function PaketPage() {
  const supabase = await createClient();
  const { data: paket } = await supabase
    .from("packages")
    .select("id, judul, gratis, durasi_menit, questions(count)")
    .order("urutan");

  // A06.05: paket berbayar terkunci bila masa aktif habis. Penjaga sebenarnya di RLS/start_attempt.
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profil } = await supabase.from("profiles").select("role, aktif_sampai").eq("id", user!.id).single();
  const berbayarOk = profil?.role === "admin" || (!!profil?.aktif_sampai && new Date(profil.aktif_sampai) > new Date());

  // X.05: skor terakhir per paket (attempt selesai terbaru). RLS membatasi ke milik sendiri.
  const { data: riwayat } = await supabase
    .from("attempts")
    .select("package_id, skor, selesai")
    .not("selesai", "is", null)
    .order("selesai", { ascending: false });
  const terakhir = new Map<string, number>();
  for (const r of riwayat ?? []) if (!terakhir.has(r.package_id) && r.skor != null) terakhir.set(r.package_id, r.skor);

  // Latihan yang sedang berjalan: jumlah soal terjawab per paket.
  const { data: berjalan } = await supabase
    .from("attempts").select("package_id, answers(count)")
    .eq("mode", "latihan").is("selesai", null).order("mulai", { ascending: false });
  const sedang = new Map<string, number>();
  for (const b of (berjalan ?? []) as unknown as { package_id: string; answers: { count: number }[] }[])
    if (!sedang.has(b.package_id)) sedang.set(b.package_id, b.answers?.[0]?.count ?? 0);

  // X.30: saran = paket terbuka yang belum pernah diselesaikan; kalau semua sudah, yang rasio skornya terendah.
  const jumlah = (p: NonNullable<typeof paket>[number]) => (p.questions as unknown as { count: number }[])?.[0]?.count ?? 0;
  const terbuka = (paket ?? []).filter((p) => (p.gratis || berbayarOk) && jumlah(p) > 0);
  const saran =
    terbuka.find((p) => !terakhir.has(p.id)) ??
    [...terbuka].sort((a, b) => terakhir.get(a.id)! / jumlah(a) - terakhir.get(b.id)! / jumlah(b))[0];

  return (
    <>
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg">Paket materi</h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Ujian SSW · Tokutei Ginou</p>
        </div>
        <ThemeToggle />
      </header>
      <main className="flex flex-col gap-gutter-md">
        {paket?.length ? (
          paket.map((p) => {
            const n = (p.questions as unknown as { count: number }[])?.[0]?.count ?? 0;
            if (!p.gratis && !berbayarOk) {
              return (
                <div key={p.id} aria-disabled="true" className="flex flex-col gap-gutter-sm rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-lg opacity-80 dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
                  <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">{n} soal</span>
                  <h2 className="font-title text-title-md">{p.judul}</h2>
                  <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Icon name="lock" className="text-[20px]" /> Terkunci · hubungi admin untuk mengaktifkan akun
                  </span>
                </div>
              );
            }
            return (
              <div key={p.id} className="flex flex-col gap-gutter-xs">
              <Link
                href={`/app/latihan/${p.id}`}
                className="flex flex-col gap-gutter-sm rounded-lg border-2 border-b-4 border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest p-gutter-lg transition-all duration-150 hover:bg-light-surface-container-low active:translate-y-[2px] active:border-b-2 dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest dark:hover:bg-dark-surface-container-low"
              >
                <span className="flex items-center justify-between gap-gutter-sm font-label text-label-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className={`inline-flex items-center gap-gutter-xs ${terakhir.has(p.id) ? "text-light-primary dark:text-dark-primary" : ""}`}>
                    {terakhir.has(p.id) && !sedang.has(p.id) && <Icon name="check_circle" className="text-[16px]" />}
                    {sedang.has(p.id) ? `Sedang dipelajari · soal ${sedang.get(p.id)}/${n}` : terakhir.has(p.id) ? `Skor terakhir ${terakhir.get(p.id)}/${n}` : "Belum dicoba"}
                  </span>
                  <span>{n} soal{p.gratis ? " · Gratis" : ""}{saran?.id === p.id ? " · Disarankan" : ""}</span>
                </span>
                <h2 className="font-title text-title-md">{p.judul}</h2>
                {(sedang.has(p.id) || terakhir.has(p.id)) && n > 0 && (
                  <span role="progressbar" aria-label={sedang.has(p.id) ? "Kemajuan latihan" : "Skor terakhir"} aria-valuenow={Math.round(((sedang.get(p.id) ?? terakhir.get(p.id))! / n) * 100)} aria-valuemin={0} aria-valuemax={100} className="h-3 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container">
                    <span className="block h-full rounded-full bg-light-primary dark:bg-dark-primary" style={{ width: `${Math.round(((sedang.get(p.id) ?? terakhir.get(p.id))! / n) * 100)}%` }} />
                  </span>
                )}
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary dark:text-dark-primary">
                  <Icon name="play_arrow" className="text-[20px]" /> {sedang.has(p.id) ? "Lanjutkan paket" : terakhir.has(p.id) ? "Ulangi latihan" : "Mulai latihan"}
                </span>
              </Link>
              <Link href={`/app/simulasi/${p.id}`} className="inline-flex min-h-touch-min items-center gap-gutter-xs px-gutter-sm font-label text-label-md text-light-primary dark:text-dark-primary">
                <Icon name="timer" className="text-[20px]" /> Simulasi ujian · {p.durasi_menit} menit
              </Link>
              </div>
            );
          })
        ) : (
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Belum ada paket.</p>
        )}
      </main>
    </>
  );
}
