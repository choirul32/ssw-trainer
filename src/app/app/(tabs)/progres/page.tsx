import { createClient } from "@/lib/supabase/server";
import { card, Icon } from "@/components/ui";

const muted = "text-light-on-surface-variant dark:text-dark-on-surface-variant";

export default async function Progres() {
  const supabase = await createClient();
  // RLS membatasi ke attempt milik sendiri.
  const [{ data: riwayat }, { data: rs }, { data: paket }] = await Promise.all([
    supabase.from("attempts").select("package_id, mode, skor, selesai").not("selesai", "is", null).not("skor", "is", null).order("selesai", { ascending: false }),
    supabase.rpc("ringkasan_hari"),
    supabase.from("packages").select("id, judul, questions(count)").order("urutan"),
  ]);
  const streak = ((Array.isArray(rs) ? rs[0] : rs) as { streak: number } | null)?.streak ?? 0;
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
    { label: "Latihan selesai", nilai: String(semua.length) },
    { label: "Rata-rata skor", nilai: semua.length ? `${rata}%` : "-" },
    { label: "Streak", nilai: `${streak} hari` },
  ];

  return (
    <>
      <h1 className="font-headline text-headline-lg">Progres</h1>
      <section aria-label="Ringkasan" className="grid animate-muncul grid-cols-3 gap-gutter-sm">
        {stat.map((s) => (
          <article key={s.label} className={`${card} flex flex-col justify-between gap-gutter-xs !p-gutter-md`}>
            <span className={`font-label text-label-sm ${muted}`}>{s.label}</span>
            <p className="font-headline text-title-lg tabular-nums">{s.nilai}</p>
          </article>
        ))}
      </section>

      {perPaket.length ? (
        <section aria-labelledby="per-paket" className="flex flex-col gap-gutter-md">
          <h2 id="per-paket" className="font-headline text-headline-md">Per paket</h2>
          {perPaket.map((p, i) => (
            <article key={p.id} className={`${card} flex animate-muncul flex-col gap-gutter-sm`} style={{ animationDelay: `${80 + i * 60}ms` }}>
              <div className="flex items-baseline justify-between gap-gutter-md">
                <h3 className="font-title text-title-md">{p.judul}</h3>
                <span className={`shrink-0 font-label text-label-sm tabular-nums ${muted}`}>{p.kali}x selesai</span>
              </div>
              <div
                role="progressbar" aria-label={`Skor terakhir ${p.judul}`} aria-valuenow={p.terakhir} aria-valuemin={0} aria-valuemax={100}
                className="h-3 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container"
              >
                <div className="h-full origin-left rounded-full bg-light-primary transition-transform duration-700 dark:bg-dark-primary" style={{ width: `${p.terakhir}%` }} />
              </div>
              <p className={`text-body-md tabular-nums ${muted}`}>Terakhir {p.terakhir}% · Terbaik {p.terbaik}%</p>
            </article>
          ))}
        </section>
      ) : (
        <section className={`${card} flex items-center gap-gutter-md`}>
          <Icon name="bar_chart" className="text-[24px] text-light-primary dark:text-dark-primary" />
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Selesaikan satu paket latihan, lalu statistiknya tampil di sini.</p>
        </section>
      )}
    </>
  );
}
