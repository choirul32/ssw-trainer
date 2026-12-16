import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, btnSecondary, card, Icon, Tunas } from "@/components/ui";
import ThemeToggle from "@/components/theme-toggle";

type Ringkas = { kartu: number; soal: number; target_kartu: number; target_soal: number; streak: number; hari_ini_tercapai: boolean };

const muted = "text-light-on-surface-variant dark:text-dark-on-surface-variant";

// Cincin progres (r=34 -> keliling 213,63), mengisi pelan dari 0.
function Cincin({ n, t }: { n: number; t: number }) {
  const C = 213.63;
  const frac = t ? Math.min(1, n / t) : 1;
  return (
    <div className="relative flex size-20 shrink-0 items-center justify-center" role="img" aria-label={`Progres sesi hari ini: ${n} dari ${t} selesai`}>
      <svg className="size-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="8" className="text-light-surface-container dark:text-dark-surface-container" />
        <circle
          cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - frac)}
          className="text-light-primary transition-[stroke-dashoffset] duration-700 dark:text-dark-primary"
        />
      </svg>
      <span className="absolute font-title text-title-md tabular-nums">{n}/{t}</span>
    </div>
  );
}

export default async function HariIni() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profil } = await supabase.from("profiles").select("nama").eq("id", user!.id).single();
  const { data: rs } = await supabase.rpc("ringkasan_hari");
  const h = (Array.isArray(rs) ? rs[0] : rs) as Ringkas | null;
  const nKartu = h ? Math.min(h.kartu, h.target_kartu) : 0;
  const nSoal = h ? Math.min(h.soal, h.target_soal) : 0;
  const total = h ? h.target_kartu + h.target_soal : 0;
  const selesai = nKartu + nSoal;
  const sisa = total - selesai;

  // Statistik tambahan dari daily_stats (hari WIB), tanpa RPC baru.
  const wib = (selisih: number) => new Date(Date.now() + 7 * 3600e3 - selisih * 864e5).toISOString().slice(0, 10);
  const { data: stats } = await supabase.from("daily_stats").select("tanggal, kartu, soal, benar").gte("tanggal", wib(6));
  const kemarin = stats?.find((r) => r.tanggal === wib(1));
  const akurasi = kemarin && kemarin.soal > 0 ? Math.round((kemarin.benar / kemarin.soal) * 100) : null;
  const tercapai = h ? (stats ?? []).filter((r) => r.kartu >= h.target_kartu && r.soal >= h.target_soal).length : 0;

  // Lanjutkan: latihan yang belum selesai. Saran: paket terbuka yang belum pernah selesai.
  const { data: berjalan } = await supabase
    .from("attempts").select("package_id, packages(judul), answers(count)")
    .eq("mode", "latihan").is("selesai", null).order("mulai", { ascending: false }).limit(1);
  const lanjut = berjalan?.[0] as unknown as { package_id: string; packages: { judul: string } | null; answers: { count: number }[] } | undefined;
  const { data: selesaiRows } = await supabase.from("attempts").select("package_id").not("selesai", "is", null);
  const sudah = new Set((selesaiRows ?? []).map((r) => r.package_id));
  const { data: paket } = await supabase.from("packages").select("id, judul, questions(count)").order("urutan");
  const saran = (paket ?? []).find((p) => !sudah.has(p.id) && p.id !== lanjut?.package_id && ((p.questions as unknown as { count: number }[])?.[0]?.count ?? 0) > 0);

  const sapa = !h ? "Siap latihan hari ini?" : h.hari_ini_tercapai ? "Target hari ini tercapai. Mantap!" : `Tinggal ${sisa} lagi untuk target hari ini.`;
  return (
    <>
      <header className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h1 className="font-headline text-headline-lg">Halo, {profil?.nama}</h1>
          <ThemeToggle />
        </div>
        {h && (
          <span className="inline-flex w-fit items-center gap-gutter-xs rounded-full border-2 border-light-outline-variant bg-light-warning-container px-gutter-md py-gutter-xs font-label text-label-sm tabular-nums text-light-on-warning-container dark:border-dark-outline-variant dark:bg-dark-warning-container dark:text-dark-on-warning-container">
            <Icon name="local_fire" className={`text-[16px] ${h.streak > 0 ? "animate-denyut" : ""}`} /> {h.streak} hari
          </span>
        )}
      </header>

      <div className="flex animate-muncul items-center gap-gutter-md">
        <Tunas className="shrink-0 text-[56px]" />
        <p className="flex-1 rounded-md border-2 border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
          {sapa}
        </p>
      </div>

      {h && (
        <section aria-labelledby="sesi-title" className={`${card} flex animate-muncul flex-col gap-gutter-lg`} style={{ animationDelay: "80ms" }}>
          <div className="flex items-center justify-between gap-gutter-lg">
            <div className="flex min-w-0 flex-col gap-gutter-xs">
              <h2 id="sesi-title" className="font-headline text-headline-md">Sesi hari ini</h2>
              <p className={`text-body-md tabular-nums ${muted}`}>{h.target_kartu - nKartu} kartu · {h.target_soal - nSoal} soal tersisa</p>
            </div>
            <Cincin n={selesai} t={total} />
          </div>
          <Link href="/app/harian" className={btnPrimary}>
            <Icon name="play_arrow" className="text-[20px]" /> Mulai sesi
          </Link>
        </section>
      )}

      {h && (
        <section aria-label="Ringkasan hari ini" className="grid animate-muncul grid-cols-2 items-stretch gap-gutter-md" style={{ animationDelay: "160ms" }}>
          <article className={`${card} flex flex-col justify-between gap-gutter-xs`}>
            <span className={`font-label text-label-sm ${muted}`}>Kartu hari ini</span>
            <p className="font-headline text-headline-md tabular-nums">{nKartu}/{h.target_kartu}</p>
          </article>
          <article className={`${card} flex flex-col justify-between gap-gutter-xs`}>
            <span className={`font-label text-label-sm ${muted}`}>Soal hari ini</span>
            <p className="font-headline text-headline-md tabular-nums">{nSoal}/{h.target_soal}</p>
          </article>
        </section>
      )}

      {h && (
        <section aria-label="Statistik" className="grid animate-muncul grid-cols-2 items-stretch gap-gutter-md" style={{ animationDelay: "200ms" }}>
          <article className={`${card} flex flex-col justify-between gap-gutter-xs`}>
            <span className={`inline-flex items-center gap-gutter-xs font-label text-label-sm ${muted}`}><Icon name="trophy_target" className="text-[16px]" /> Akurasi kemarin</span>
            <p className="font-headline text-headline-md tabular-nums">{akurasi === null ? "–" : `${akurasi}%`}</p>
          </article>
          <article className={`${card} flex flex-col justify-between gap-gutter-xs`}>
            <span className={`inline-flex items-center gap-gutter-xs font-label text-label-sm ${muted}`}><Icon name="today" className="text-[16px]" /> Target tercapai</span>
            <p className="font-headline text-headline-md tabular-nums">{tercapai} dari 7 hari</p>
          </article>
        </section>
      )}

      {lanjut && (
        <section className={`${card} flex animate-muncul flex-col gap-gutter-sm`} style={{ animationDelay: "220ms" }}>
          <span className={`font-label text-label-sm ${muted}`}>Lanjutkan</span>
          <h2 className="font-title text-title-md">{lanjut.packages?.judul} · {lanjut.answers?.[0]?.count ?? 0} soal terjawab</h2>
          <Link href={`/app/latihan/${lanjut.package_id}`} className={btnSecondary}>Lanjutkan</Link>
        </section>
      )}

      {saran && (
        <Link href={`/app/latihan/${saran.id}`} className={`${card} flex min-h-touch-min animate-muncul flex-col gap-gutter-xs border-b-4 border-b-light-outline-shade active:translate-y-[2px] active:border-b-2 dark:border-b-dark-outline-shade`} style={{ animationDelay: "240ms" }}>
          <span className={`font-label text-label-sm ${muted}`}>Saran berikutnya</span>
          <span className="font-title text-title-md">{saran.judul}</span>
        </Link>
      )}

      {([
        { href: "/app/paket", judul: "Latihan soal", teks: "Pilih paket dan kerjakan soalnya satu per satu.", icon: "menu_book" },
        { href: "/app/kartu", judul: "Kartu istilah", teks: "Hafalkan istilah dari soal, jadwalnya diatur otomatis.", icon: "translate" },
      ] as const).map((m, i) => (
        <Link
          key={m.href}
          href={m.href}
          className={`${card} flex min-h-touch-min animate-muncul items-center justify-between gap-gutter-md border-b-4 border-b-light-outline-shade transition-all duration-150 hover:bg-light-surface-container-low active:translate-y-[2px] active:border-b-2 dark:border-b-dark-outline-shade dark:hover:bg-dark-surface-container-low`}
          style={{ animationDelay: `${240 + i * 80}ms` }}
        >
          <span className="flex min-w-0 flex-col gap-gutter-xs">
            <span className="font-title text-title-md">{m.judul}</span>
            <span className={`text-body-md ${muted}`}>{m.teks}</span>
          </span>
          <Icon name="arrow_forward" className={`text-[24px] ${muted}`} />
        </Link>
      ))}
    </>
  );
}
