import Link from "next/link";
import DeretHari from "@/components/deret-hari";
import Peternakan from "@/components/peternakan";
import ThemeToggle from "@/components/theme-toggle";
import { btnPrimary, Icon, muted } from "@/components/ui";
import { isiBabak, posisiBabak } from "@/lib/babak";
import { denganKartuHabis, deret7Hari, rekorStreak, ringkasanHari, sisaHarian, statistik7Hari, wib } from "@/lib/harian";
import { createClient } from "@/lib/supabase/server";
import { kabarSapi, suasanaWib } from "@/lib/ternak";
import ModeInfo from "./mode-info";

type Paket = { id: string; judul: string; questions: { count: number }[] };
type Langkah = { tahap?: 1 | 2 | 3; judul: string; info: string; href: string; tombol: string };

export const metadata = { title: "Hari ini" };

export default async function HariIni() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: profil }, h, stats, { data: berjalan }, { data: selesaiRows }, { data: paketRows }] = await Promise.all([
    supabase.from("profiles").select("nama").eq("id", user!.id).single(),
    ringkasanHari(supabase),
    statistik7Hari(supabase),
    supabase.from("attempts").select("package_id, answers(count)").eq("mode", "latihan").is("selesai", null).order("mulai", { ascending: false }).limit(1),
    supabase.from("attempts").select("package_id, mode, skor").in("mode", ["latihan", "simulasi"]).not("selesai", "is", null),
    supabase.from("packages").select("id, judul, questions(count)").order("urutan"),
  ]);

  // Soal beres tapi kartu hari ini sudah habis: sesi harian tidak bisa dilanjutkan, jadi maju ke langkah lain.
  const kartuHabis = !!stats.find((r) => r.tanggal === wib())?.kartu_habis;
  const harianHabis = !!h && !h.hari_ini_tercapai && h.soal >= h.target_soal && (kartuHabis || (await sisaHarian(supabase, h)).kartuHabis);
  const harianSelesai = !!h?.hari_ini_tercapai || harianHabis;
  const babak = h && !harianSelesai ? posisiBabak(denganKartuHabis(h, kartuHabis)) : null;
  const rekor = h && h.streak === 0 ? await rekorStreak(supabase) : 0;
  const { suasana, sapa } = suasanaWib();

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
  const langkah: Langkah =
    babak ? {
      tahap: 1, href: "/app/harian",
      judul: babak.ke === 1 && babak.selesai === 0 ? (babak.dari === 1 ? "Satu babak untuk hari ini" : `${babak.dari} babak untuk hari ini`) : `Babak ${babak.ke} dari ${babak.dari}`,
      info: `${babak.selesai > 0 ? "Tersisa " : "Babak ini: "}${isiBabak(babak)}.`,
      tombol: `${babak.ke === 1 && babak.selesai === 0 ? "Mulai" : "Lanjut"} babak ${babak.ke}`,
    }
    : lanjut ? { tahap: 2, judul: lanjut.judul, info: `Latihan, ${terjawab} dari ${lanjut.n} terjawab.`, href: `/app/latihan/${lanjut.id}`, tombol: "Lanjutkan latihan" }
    : saran ? { tahap: 2, judul: saran.judul, info: `Latihan baru, ${saran.n} soal.`, href: `/app/latihan/${saran.id}`, tombol: "Mulai latihan" }
    : siapSim ? { tahap: 3, judul: `Simulasi ${siapSim.judul}`, info: `Latihanmu ${persenLatihan(siapSim)}%. Saatnya ukur diri.`, href: `/app/simulasi/${siapSim.id}`, tombol: "Buka simulasi" }
    : { judul: "Semua langkah beres", info: "Sesi harian dan paket sudah dikerjakan. Ulangi lewat Kartu atau Paket.", href: "/app/kartu", tombol: "Buka kartu istilah" };

  const jalur: { tahap?: Langkah["tahap"]; judul: string; ket: string; href: string }[] = [
    { tahap: 1, judul: "Sesi harian", href: "/app/harian", ket: harianHabis ? "Kartu hari ini habis" : harianSelesai ? "Selesai" : babak ? `${babak.ke - 1} dari ${babak.dari} babak` : "" },
    { tahap: 2, judul: "Latihan per paket", href: lanjut ? `/app/latihan/${lanjut.id}` : "/app/paket", ket: lanjut ? `${lanjut.judul}, ${terjawab}/${lanjut.n}` : `${paket.filter((p) => terbaik.has(p.id)).length}/${paket.length} paket` },
    { tahap: 3, judul: "Simulasi ujian", href: "/app/paket", ket: "Berwaktu" },
    { judul: "Kartu istilah", href: "/app/kartu", ket: "Kapan saja" },
  ];

  return (
    <>
      <Peternakan
        streak={h?.streak ?? 0} suasana={suasana} isi={harianSelesai ? 1 : babak ? (babak.ke - 1) / babak.dari : 0}
        className="-mx-page-margin -mt-gutter-lg h-[clamp(290px,46dvh,380px)]"
      >
        <div className="relative flex items-start justify-between gap-gutter-sm p-page-margin">
          <div className="min-w-0">
            <h1 className="break-words font-headline text-[26px] font-extrabold leading-8">{sapa}, {profil?.nama}</h1>
            {h && <p className="mt-gutter-xs text-balance text-body-lg font-bold">{kabarSapi(h.streak, rekor)}</p>}
          </div>
          <ThemeToggle />
        </div>
      </Peternakan>

      <div className="relative -mx-page-margin -mt-9 flex flex-col gap-gutter-xl rounded-t-[24px] bg-light-background px-page-margin pt-gutter-xl dark:bg-dark-background">
        <section aria-labelledby="langkah-judul" className="flex flex-col gap-gutter-md">
          <div>
            {harianSelesai && <p className="font-label text-label-md text-light-primary dark:text-dark-primary">{harianHabis ? "Kartu hari ini sudah habis" : "Target hari ini tercapai"}</p>}
            <h2 id="langkah-judul" className="font-headline text-headline-md">{langkah.judul}</h2>
            <p className={`text-body-md ${muted}`}>{langkah.info}</p>
          </div>
          <Link href={langkah.href} className={`${btnPrimary} min-h-14`}>
            <Icon name="play_arrow" className="text-[20px]" /> {langkah.tombol}
          </Link>
        </section>

        <DeretHari hari={deret7Hari(stats, h)} />

        <section aria-labelledby="jalur-judul">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 id="jalur-judul" className="font-title text-title-lg">Jalur belajar</h2>
            <ModeInfo />
          </div>
          <ol className="divide-y-2 divide-light-outline-variant dark:divide-dark-outline-variant">
            {jalur.map((j) => (
              <li key={j.judul}>
                <Link href={j.href} aria-current={j.tahap && langkah.tahap === j.tahap ? "step" : undefined} className="flex min-h-14 items-center justify-between gap-gutter-md py-gutter-sm">
                  <span className="shrink-0 font-title text-title-md">{j.judul}</span>
                  <span className={`flex min-w-0 items-center gap-gutter-xs text-right font-label text-label-md tabular-nums ${muted}`}>
                    <span className="truncate">{j.ket}</span> <Icon name="arrow_forward" className="text-[18px]" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
