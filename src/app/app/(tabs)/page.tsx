import type { ReactNode } from "react";
import Link from "next/link";
import { ringkasanHari, sisaHarian } from "@/lib/harian";
import { createClient } from "@/lib/supabase/server";
import { card, cardTap, Chip, Icon, muted, type IconName } from "@/components/ui";
import ThemeToggle from "@/components/theme-toggle";
import ModeInfo from "./mode-info";

type Paket = { id: string; judul: string; questions: { count: number }[] };
type Langkah = { tahap: 1 | 2 | 3; judul: string; info: string; href: string; persen?: number };

export const metadata = { title: "Hari ini" };

export default async function HariIni() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const wib = (selisih: number) => new Date(Date.now() + 7 * 3600e3 - selisih * 864e5).toISOString().slice(0, 10);
  const [{ data: profil }, h, { data: stats }, { data: berjalan }, { data: selesaiRows }, { data: paketRows }] = await Promise.all([
    supabase.from("profiles").select("nama").eq("id", user!.id).single(),
    ringkasanHari(supabase),
    supabase.from("daily_stats").select("soal, benar").gte("tanggal", wib(6)),
    supabase.from("attempts").select("package_id, answers(count)").eq("mode", "latihan").is("selesai", null).order("mulai", { ascending: false }).limit(1),
    supabase.from("attempts").select("package_id, mode, skor").in("mode", ["latihan", "simulasi"]).not("selesai", "is", null),
    supabase.from("packages").select("id, judul, questions(count)").order("urutan"),
  ]);

  const nKartu = h ? Math.min(h.kartu, h.target_kartu) : 0;
  const nSoal = h ? Math.min(h.soal, h.target_soal) : 0;
  const total = h ? h.target_kartu + h.target_soal : 0;
  const selesai = nKartu + nSoal;

  // Soal beres tapi kartu hari ini sudah habis: sesi harian tidak bisa dilanjutkan, jadi maju ke langkah lain.
  const harianHabis = !!h && !h.hari_ini_tercapai && nSoal === h.target_soal && (await sisaHarian(supabase, h)).kartuHabis;

  // Akurasi 7 hari terakhir (hari WIB) dari daily_stats.
  const jSoal = (stats ?? []).reduce((a, r) => a + r.soal, 0);
  const akurasi = jSoal ? Math.round(((stats ?? []).reduce((a, r) => a + r.benar, 0) / jSoal) * 100) : null;

  // Paket terbuka (soal terlihat lewat RLS) + skor latihan terbaik + simulasi yang sudah dikerjakan.
  const paket = ((paketRows ?? []) as unknown as Paket[]).map((p) => ({ ...p, n: p.questions?.[0]?.count ?? 0 })).filter((p) => p.n > 0);
  const terbaik = new Map<string, number>();
  const sudahSim = new Set<string>();
  for (const r of selesaiRows ?? []) {
    if (r.mode === "simulasi") sudahSim.add(r.package_id);
    else terbaik.set(r.package_id, Math.max(terbaik.get(r.package_id) ?? 0, r.skor ?? 0));
  }
  const persenLatihan = (p: { id: string; n: number }) => Math.round(((terbaik.get(p.id) ?? 0) / p.n) * 100);

  const b = berjalan?.[0] as unknown as { package_id: string; answers: { count: number }[] } | undefined;
  const lanjut = b && paket.find((p) => p.id === b.package_id);
  const terjawab = b?.answers?.[0]?.count ?? 0;
  const saran = paket.find((p) => !terbaik.has(p.id) && p.id !== lanjut?.id);
  const siapSim = paket.find((p) => persenLatihan(p) >= 80 && !sudahSim.has(p.id));

  // Langkah berikutnya: harian belum tercapai -> latihan berjalan -> paket disarankan -> simulasi.
  const langkah: Langkah | null =
    h && !h.hari_ini_tercapai && !harianHabis ? { tahap: 1, judul: "Sesi harian", info: [h.target_kartu > nKartu && `${h.target_kartu - nKartu} kartu`, h.target_soal > nSoal && `${h.target_soal - nSoal} soal`].filter(Boolean).join(", lalu "), href: "/app/harian", persen: total ? (selesai / total) * 100 : 0 }
    : lanjut ? { tahap: 2, judul: lanjut.judul, info: `Latihan · ${terjawab}/${lanjut.n} terjawab`, href: `/app/latihan/${lanjut.id}`, persen: (terjawab / lanjut.n) * 100 }
    : saran ? { tahap: 2, judul: saran.judul, info: `Latihan baru · ${saran.n} soal`, href: `/app/latihan/${saran.id}` }
    : siapSim ? { tahap: 3, judul: `Simulasi ${siapSim.judul}`, info: `Latihanmu ${persenLatihan(siapSim)}%. Saatnya ukur diri.`, href: `/app/simulasi/${siapSim.id}` }
    : null;

  const tanggal = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jakarta" }).format(new Date());
  const kesiapan = paket.filter((p) => terbaik.has(p.id)).length;
  const harianSelesai = !!h?.hari_ini_tercapai || harianHabis;

  const jalur: { tahap: 1 | 2 | 3; judul: string; teks: string; href: string; catatan?: string }[] = [
    { tahap: 1, judul: "Sesi harian", teks: "Tiap hari. Kartu istilah dulu, lalu soal campuran.", href: "/app/harian", catatan: harianHabis ? "Kartu hari ini sudah habis" : harianSelesai ? "Selesai hari ini" : undefined },
    { tahap: 2, judul: "Latihan per paket", teks: "Saat belajar topik. Langsung tahu benar/salah tiap soal.", href: lanjut ? `/app/latihan/${lanjut.id}` : "/app/paket", catatan: lanjut ? `${lanjut.judul} · ${terjawab}/${lanjut.n} terjawab` : undefined },
    { tahap: 3, judul: "Simulasi ujian", teks: "Saat ingin mengukur diri. Berwaktu, pembahasan di akhir.", href: "/app/paket" },
  ];

  return (
    <>
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="flex min-w-0 flex-col">
          <span className={`text-body-md ${muted}`}>{tanggal}</span>
          <h1 className="font-headline text-headline-lg">Halo, {profil?.nama}</h1>
        </div>
        <div className="flex items-center gap-gutter-xs">
          {h && (
            <Chip tone="warn">
              <Icon name="local_fire" className="text-[16px]" /> {h.streak} hari
            </Chip>
          )}
          <ThemeToggle />
        </div>
      </header>

      <section
        aria-labelledby="langkah-judul"
        className="flex animate-muncul flex-col gap-gutter-md rounded-xl bg-light-primary p-gutter-lg text-light-on-primary shadow-[0_4px_0_var(--color-light-primary-shade)] dark:bg-dark-primary dark:text-dark-on-primary dark:shadow-[0_4px_0_var(--color-dark-primary-shade)]"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-wide">Langkah berikutnya</span>
          <h2 id="langkah-judul" className="font-headline text-headline-md">{langkah?.judul ?? "Semua langkah beres"}</h2>
          <p className="text-body-md tabular-nums">{langkah?.info ?? "Sesi harian dan paket sudah dikerjakan. Ulangi lewat Kartu atau Paket."}</p>
        </div>
        {langkah?.persen !== undefined && (
          <div className="h-2 overflow-hidden rounded-full bg-white/25 dark:bg-black/20" role="progressbar" aria-label="Kemajuan langkah ini" aria-valuenow={Math.round(langkah.persen)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-white dark:bg-dark-on-primary" style={{ width: `${Math.min(100, langkah.persen)}%` }} />
          </div>
        )}
        <Link
          href={langkah?.href ?? "/app/kartu"}
          className="inline-flex min-h-touch-min w-full items-center justify-center gap-gutter-sm rounded-md bg-light-on-primary px-gutter-lg py-gutter-md font-label text-label-lg text-light-primary shadow-[0_4px_0_rgba(0,0,0,.18)] transition duration-150 active:translate-y-[2px] active:shadow-[0_2px_0_rgba(0,0,0,.18)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white dark:focus-visible:outline-dark-on-primary dark:bg-dark-on-primary dark:text-dark-on-primary-container"
        >
          <Icon name="play_arrow" className="text-[20px]" /> {langkah ? "Lanjutkan" : "Buka kartu istilah"}
        </Link>
      </section>

      {h && (
        <section aria-label="Progres ringkas" className="grid animate-muncul grid-cols-3 gap-gutter-sm" style={{ animationDelay: "80ms" }}>
          {([
            ["Hari ini", `${selesai}/${total}`],
            ["Akurasi 7 hari", akurasi === null ? "–" : `${akurasi}%`],
            ["Paket dilatih", `${kesiapan}/${paket.length}`],
          ] as const).map(([l, v]) => (
            <article key={l} className={`${card} flex flex-col justify-between gap-gutter-xs !p-gutter-md`}>
              <span className={`font-label text-label-sm ${muted}`}>{l}</span>
              <span className="font-title text-title-md tabular-nums">{v}</span>
            </article>
          ))}
        </section>
      )}

      <section aria-labelledby="jalur-judul" className="flex animate-muncul flex-col gap-gutter-sm" style={{ animationDelay: "160ms" }}>
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 id="jalur-judul" className="font-title text-title-md">Jalur belajar</h2>
          <ModeInfo />
        </div>
        <ol className="flex flex-col gap-gutter-sm">
          {jalur.map((j) => {
            const sekarang = langkah?.tahap === j.tahap;
            const beres = j.tahap === 1 && harianSelesai;
            return (
              <li key={j.tahap}>
                <Link href={j.href} className={`${cardTap} items-start gap-gutter-md`} aria-current={sekarang ? "step" : undefined}>
                  <Titik aktif={sekarang} beres={beres}>{beres ? <Icon name="check" className="text-[18px]" /> : j.tahap}</Titik>
                  <span className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
                    <span className="font-title text-title-md">{j.judul}</span>
                    <span className={`text-body-md ${muted}`}>{j.teks}</span>
                    {j.catatan && <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">{j.catatan}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
        <Pintasan href="/app/kartu" icon="translate" judul="Kartu istilah" teks="Kapan saja, untuk hafalan tambahan." />
      </section>
    </>
  );
}

function Titik({ aktif, beres, children }: { aktif: boolean; beres: boolean; children: ReactNode }) {
  const warna = aktif
    ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
    : beres
      ? "bg-light-primary-container text-light-primary dark:bg-dark-primary-container dark:text-dark-primary"
      : "bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant";
  return <span aria-hidden="true" className={`flex size-9 shrink-0 items-center justify-center rounded-full font-title text-title-md tabular-nums ${warna}`}>{children}</span>;
}

function Pintasan({ href, icon, judul, teks }: { href: string; icon: IconName; judul: string; teks: string }) {
  return (
    <Link href={href} className={`${cardTap} items-center gap-gutter-md`}>
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-light-primary-container text-[18px] text-light-primary dark:bg-dark-primary-container dark:text-dark-primary">
        <Icon name={icon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
        <span className="font-title text-title-md">{judul}</span>
        <span className={`text-body-md ${muted}`}>{teks}</span>
      </span>
      <Icon name="arrow_forward" className={`text-[22px] ${muted}`} />
    </Link>
  );
}
