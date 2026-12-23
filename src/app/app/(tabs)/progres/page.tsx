import { createClient } from "@/lib/supabase/server";
import { card, Chip, Icon, muted } from "@/components/ui";
import ThemeToggle from "@/components/theme-toggle";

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
  // Hari WIB (ADR-07).
  const wib = (selisih: number) => new Date(Date.now() + 7 * 3600e3 - selisih * 864e5).toISOString().slice(0, 10);
  // RLS membatasi ke data milik sendiri.
  const [{ data: riwayat }, { data: rs }, { data: paketRows }, { data: stats }] = await Promise.all([
    supabase.from("attempts").select("package_id, mode, skor").in("mode", ["latihan", "simulasi"]).not("selesai", "is", null).not("skor", "is", null),
    supabase.rpc("ringkasan_hari"),
    supabase.from("packages").select("id, judul, questions(count)").order("urutan"),
    supabase.from("daily_stats").select("tanggal, kartu, soal, kartu_habis").gte("tanggal", wib(6)),
  ]);

  const h = (Array.isArray(rs) ? rs[0] : rs) as { streak: number; target_kartu: number; target_soal: number } | null;
  const streak = h?.streak ?? 0;
  const hari = Array.from({ length: 7 }, (_, i) => {
    const tgl = wib(6 - i);
    const r = stats?.find((x) => x.tanggal === tgl);
    const nama = (weekday: "short" | "long") => new Date(tgl + "T00:00:00Z").toLocaleDateString("id-ID", { weekday, timeZone: "UTC" });
    return { tgl, pendek: nama("short"), panjang: nama("long"), ok: !!h && ((r?.kartu ?? 0) >= h.target_kartu || !!r?.kartu_habis) && (r?.soal ?? 0) >= h.target_soal, hariIni: i === 6 };
  });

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
            <span className={`font-label text-label-sm tabular-nums ${muted}`}>{streak > 0 ? `${streak} hari beruntun` : "Target harian"}</span>
          </div>
          <ol className="grid grid-cols-7 gap-gutter-xs">
            {hari.map((d) => (
              <li key={d.tgl} className="flex flex-col items-center gap-gutter-xs">
                <span
                  role="img" aria-label={`${d.panjang}${d.hariIni ? " (hari ini)" : ""}: target ${d.ok ? "tercapai" : "belum tercapai"}`}
                  className={`flex size-8 items-center justify-center rounded-full border-2 ${d.ok
                    ? "border-light-primary bg-light-primary text-light-on-primary dark:border-dark-primary dark:bg-dark-primary dark:text-dark-on-primary"
                    : d.hariIni ? "border-light-primary dark:border-dark-primary" : "border-light-outline-variant dark:border-dark-outline-variant"}`}
                >
                  {d.ok && <Icon name="check" className="text-[18px]" />}
                </span>
                <span aria-hidden="true" className={`font-label text-label-sm ${d.hariIni ? "" : muted}`}>{d.pendek}</span>
              </li>
            ))}
          </ol>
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
