import { createClient } from "@/lib/supabase/server";
import { card, Icon } from "@/components/ui";
import ThemeToggle from "@/components/theme-toggle";

const muted = "text-light-on-surface-variant dark:text-dark-on-surface-variant";

export default async function Progres() {
  const supabase = await createClient();
  // RLS membatasi ke attempt milik sendiri.
  const [{ data: riwayat }, { data: rs }, { data: paket }] = await Promise.all([
    supabase.from("attempts").select("package_id, mode, skor, selesai").not("selesai", "is", null).not("skor", "is", null).order("selesai", { ascending: false }),
    supabase.rpc("ringkasan_hari"),
    supabase.from("packages").select("id, judul, questions(count)").order("urutan"),
  ]);
  const h = (Array.isArray(rs) ? rs[0] : rs) as { streak: number; target_kartu: number; target_soal: number } | null;
  const streak = h?.streak ?? 0;
  // Target 7 hari terakhir (hari WIB), dari daily_stats.
  const wib = (selisih: number) => new Date(Date.now() + 7 * 3600e3 - selisih * 864e5).toISOString().slice(0, 10);
  const { data: stats } = await supabase.from("daily_stats").select("tanggal, kartu, soal").gte("tanggal", wib(6));
  const hari = Array.from({ length: 7 }, (_, i) => {
    const tgl = wib(6 - i);
    const r = stats?.find((x) => x.tanggal === tgl);
    const nama = new Date(tgl + "T00:00:00Z").toLocaleDateString("id-ID", { weekday: "short", timeZone: "UTC" });
    return { tgl, nama, ok: !!h && !!r && r.kartu >= h.target_kartu && r.soal >= h.target_soal, hariIni: i === 6 };
  });
  const tercapai = hari.filter((d) => d.ok).length;
  const jumlah = new Map((paket ?? []).map((p) => [p.id, (p.questions as unknown as { count: number }[])?.[0]?.count ?? 0]));
  const persen = (skor: number, id: string) => { const n = jumlah.get(id) ?? 0; return n ? Math.round((skor / n) * 100) : 0; };

  const semua = riwayat ?? [];
  const rata = semua.length ? Math.round(semua.reduce((a, r) => a + persen(r.skor!, r.package_id), 0) / semua.length) : 0;

  // Per paket: skor terakhir dan terbaik (persen).
  const perPaket = (paket ?? [])
    .map((p) => {
      const r = semua.filter((x) => x.package_id === p.id).map((x) => persen(x.skor!, p.id));
      return { id: p.id, judul: p.judul, kali: r.length, terakhir: r[0], terbaik: Math.max(0, ...r) };
    })
    .filter((p) => p.kali > 0);

  const stat = [
    { label: "Streak aktif", nilai: `${streak} hari` },
    { label: "Akurasi rata-rata", nilai: semua.length ? `${rata}%` : "-" },
  ];

  return (
    <>
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg">Progres belajar</h1>
          <p className={`text-body-md ${muted}`}>Ringkasan kesiapan ujian SSW</p>
        </div>
        <ThemeToggle />
      </header>

      <section aria-label="Kesiapan" className={`${card} flex animate-muncul flex-col gap-gutter-sm`}>
        <span className={`font-label text-label-sm ${muted}`}>Perkiraan kesiapan ujian</span>
        <p className="font-headline text-headline-lg tabular-nums text-light-primary dark:text-dark-primary">{semua.length ? `${rata}%` : "-"}</p>
        <p className={`text-body-md ${muted}`}>{semua.length ? `Rata-rata skor dari ${semua.length} latihan selesai` : "Selesaikan satu paket latihan, lalu perkiraan tampil di sini."}</p>
      </section>

      <section aria-labelledby="target-minggu" className={`${card} flex animate-muncul flex-col gap-gutter-md`} style={{ animationDelay: "60ms" }}>
        <div className="flex items-baseline justify-between gap-gutter-md">
          <h2 id="target-minggu" className="font-title text-title-md">Target minggu ini</h2>
          <span className={`font-label text-label-sm tabular-nums ${muted}`}>{tercapai} dari 7 hari</span>
        </div>
        <ol className="grid grid-cols-7 gap-gutter-xs">
          {hari.map((d) => (
            <li key={d.tgl} className="flex flex-col items-center gap-gutter-xs">
              <span className={`font-label text-label-sm capitalize ${muted}`}>{d.nama}</span>
              <span
                role="img" aria-label={`${d.nama}: ${d.ok ? "target tercapai" : d.hariIni ? "hari ini, belum tercapai" : "tidak tercapai"}`}
                className={`flex size-9 items-center justify-center rounded-full ${d.ok ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary" : "bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant"}`}
              >
                {d.ok ? <Icon name="check" className="text-[18px]" /> : d.hariIni ? "•" : "–"}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Ringkasan" className="grid animate-muncul grid-cols-2 gap-gutter-md" style={{ animationDelay: "120ms" }}>
        {stat.map((x) => (
          <article key={x.label} className={`${card} flex flex-col justify-between gap-gutter-xs`}>
            <span className={`font-label text-label-sm ${muted}`}>{x.label}</span>
            <p className="font-headline text-headline-md tabular-nums">{x.nilai}</p>
          </article>
        ))}
      </section>

      {perPaket.length ? (
        <section aria-labelledby="per-paket" className={`${card} flex animate-muncul flex-col gap-gutter-md`} style={{ animationDelay: "180ms" }}>
          <h2 id="per-paket" className="font-title text-title-md">Akurasi per topik</h2>
          {perPaket.map((p) => (
            <div key={p.id} className="flex flex-col gap-gutter-xs">
              <div className="flex items-baseline justify-between gap-gutter-md">
                <h3 className="text-body-md font-semibold">{p.judul}</h3>
                <span className="shrink-0 font-label text-label-sm tabular-nums text-light-primary dark:text-dark-primary">{p.terakhir}%</span>
              </div>
              <div
                role="progressbar" aria-label={`Skor terakhir ${p.judul}`} aria-valuenow={p.terakhir} aria-valuemin={0} aria-valuemax={100}
                className="h-3 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container"
              >
                <div className="h-full origin-left rounded-full bg-light-primary transition-transform duration-700 dark:bg-dark-primary" style={{ width: `${p.terakhir}%` }} />
              </div>
              <p className={`font-label text-label-sm tabular-nums ${muted}`}>{p.kali}x selesai · Terbaik {p.terbaik}%</p>
            </div>
          ))}
        </section>
      ) : (
        <section className={`${card} flex items-center gap-gutter-md`}>
          <Icon name="bar_chart" className="text-[24px] text-light-primary dark:text-dark-primary" />
          <p className={`text-body-md ${muted}`}>Selesaikan satu paket latihan, lalu akurasi per topik tampil di sini.</p>
        </section>
      )}
    </>
  );
}
