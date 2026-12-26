import { createClient } from "@/lib/supabase/server";
import DeretHari from "@/components/deret-hari";
import ThemeToggle from "@/components/theme-toggle";
import { card, Chip, muted } from "@/components/ui";
import { deret7Hari, rekorStreak, ringkasanHari, statistik7Hari } from "@/lib/harian";

const SIAP = 80; // persen simulasi terbaik agar satu paket dihitung siap

function Bilah({ label, nilai }: { label: string; nilai: number }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={nilai} aria-valuemin={0} aria-valuemax={100}
      className="h-2.5 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container">
      <div className="h-full rounded-full bg-light-primary dark:bg-dark-primary" style={{ width: `${nilai}%` }} />
    </div>
  );
}

export const metadata = { title: "Progres" };

export default async function Progres() {
  const supabase = await createClient();
  // RLS membatasi ke data milik sendiri.
  const [{ data: riwayat }, h, { data: paketRows }, stats, rekor] = await Promise.all([
    supabase.from("attempts").select("package_id, mode, skor").in("mode", ["latihan", "simulasi"]).not("selesai", "is", null).not("skor", "is", null),
    ringkasanHari(supabase),
    supabase.from("packages").select("id, judul, questions(count)").order("urutan"),
    statistik7Hari(supabase),
    rekorStreak(supabase),
  ]);
  const streak = h?.streak ?? 0;
  const jSoal = stats.reduce((a, r) => a + r.soal, 0);
  const akurasi = jSoal ? `${Math.round((stats.reduce((a, r) => a + r.benar, 0) / jSoal) * 100)}%` : "–";
  const hariIni = h ? `${Math.min(h.kartu, h.target_kartu) + Math.min(h.soal, h.target_soal)}/${h.target_kartu + h.target_soal}` : "–";

  // Skor terbaik per paket. n = 0: soal disembunyikan RLS (terkunci) atau paket kosong, persen tidak bisa dihitung.
  const paket = (paketRows ?? []).map((p) => {
    const n = (p.questions as unknown as { count: number }[])?.[0]?.count ?? 0;
    const terbaik = (mode: string) => {
      const skor = (riwayat ?? []).filter((r) => r.package_id === p.id && r.mode === mode).map((r) => r.skor as number);
      return n && skor.length ? Math.round((Math.max(...skor) / n) * 100) : null;
    };
    return { id: p.id, judul: p.judul, n, simulasi: terbaik("simulasi"), latihan: terbaik("latihan") };
  });
  const siap = paket.filter((p) => (p.simulasi ?? 0) >= SIAP).length;

  return (
    <>
      <header className="flex items-start justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-lg">Progres</h1>
        <ThemeToggle />
      </header>
      <div className="flex flex-col gap-gutter-md">
        <dl className="grid grid-cols-3 gap-gutter-sm">
          {([["Hari ini", hariIni], ["Akurasi 7 hari", akurasi], ["Paket dilatih", `${paket.filter((p) => p.latihan !== null).length}/${paket.filter((p) => p.n > 0).length}`]] as const).map(([l, v]) => (
            <div key={l} className={`${card} flex flex-col justify-between gap-gutter-xs !p-gutter-md`}>
              <dt className={`font-label text-label-sm ${muted}`}>{l}</dt>
              <dd className="font-title text-title-md tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="kesiapan" className={`${card} flex flex-col gap-gutter-md`}>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 id="kesiapan" className="font-title text-title-md">Kesiapan ujian</h2>
            <Chip tone={paket.length > 0 && siap === paket.length ? "ok" : "warn"}>{siap} dari {paket.length} paket ≥ {SIAP}%</Chip>
          </div>
          <Bilah label="Paket yang siap" nilai={paket.length ? Math.round((siap / paket.length) * 100) : 0} />
          <p className={`text-body-md ${muted}`}>Dihitung dari skor simulasi terbaik tiap paket. Target: semua paket {SIAP}% ke atas.</p>
        </section>

        <section aria-labelledby="tujuh-hari" className={`${card} flex flex-col gap-gutter-md`}>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h2 id="tujuh-hari" className="font-title text-title-md">7 hari terakhir</h2>
            <span className={`font-label text-label-sm tabular-nums ${muted}`}>{[streak > 0 && `${streak} hari beruntun`, rekor > 0 && `rekor ${rekor}`].filter(Boolean).join(" · ") || "Target harian"}</span>
          </div>
          <DeretHari hari={deret7Hari(stats, h)} />
        </section>

        <section aria-labelledby="per-paket" className={`${card} flex flex-col gap-gutter-md`}>
          <h2 id="per-paket" className="font-title text-title-md">Skor per paket</h2>
          {paket.length === 0 && <p className={`text-body-md ${muted}`}>Belum ada paket.</p>}
          {paket.map((p) => (
            <div key={p.id} className="flex flex-col gap-gutter-xs">
              <div className="flex items-baseline justify-between gap-gutter-md text-body-md">
                <h3 className="min-w-0 break-words">{p.judul}</h3>
                <span className={`shrink-0 tabular-nums ${p.simulasi === null ? muted : "font-semibold"}`}>
                  {p.simulasi !== null ? `${p.simulasi}%` : p.n ? "belum simulasi" : "terkunci"}
                </span>
              </div>
              <Bilah label={`Simulasi terbaik ${p.judul}`} nilai={p.simulasi ?? 0} />
              {p.latihan !== null && <p className={`font-label text-label-sm tabular-nums ${muted}`}>Latihan terbaik {p.latihan}%</p>}
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
