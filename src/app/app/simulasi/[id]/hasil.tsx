import Link from "next/link";
import { SesiBar } from "@/components/sesi";
import type { Terjemahan } from "@/components/soal-view";
import { btnPrimary, card, Chip, Icon, Konfeti, muted } from "@/components/ui";
import { fokusMasuk } from "@/lib/fokus";
import type { HasilSimulasi } from "../actions";
import Pembahasan from "./pembahasan";

type Soal = { id: string; teks_ja: string; opsi: string[] };

export default function HasilView({ judul, soal, hasil, terjemahan, kembali }: {
  judul: string; soal: Soal[]; hasil: HasilSimulasi; terjemahan: Record<string, Terjemahan>; kembali: string;
}) {
  const { skor, bahas, detik } = hasil;
  const persen = Math.round((skor / soal.length) * 100);
  const kosong = bahas.filter((b) => b.pilihan === null).length;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin pb-gutter-lg">
      <SesiBar href={kembali} labelTutup="Kembali ke paket" n={skor} total={soal.length} label="Jawaban benar" />
      <section className={`${card} relative flex flex-col items-center gap-gutter-sm text-center`}>
        <Konfeti />
        <h1 ref={fokusMasuk} tabIndex={-1} className={`outline-hidden font-label text-label-sm uppercase tracking-wider ${muted}`}>Hasil simulasi · {judul}</h1>
        <p className="font-headline text-[56px] leading-[60px] tabular-nums">
          {skor}<span className={`text-[28px] ${muted}`}>/{soal.length}</span>
        </p>
        <Chip tone={persen >= 80 ? "ok" : "warn"}>{persen}% · waktu {Math.max(1, Math.round(detik / 60))} menit</Chip>
        {bahas.length > 0 && (
          <p className="flex flex-wrap justify-center gap-gutter-md text-body-md tabular-nums">
            <span className="inline-flex items-center gap-gutter-xs"><Icon name="check" className="text-[18px] text-light-success dark:text-dark-success" /> {skor} benar</span>
            <span className="inline-flex items-center gap-gutter-xs"><Icon name="close" className="text-[18px] text-light-error dark:text-dark-error" /> {bahas.length - skor - kosong} salah</span>
            <span className={muted}>{kosong} kosong</span>
          </p>
        )}
      </section>
      {bahas.length > 0 && <Pembahasan soal={soal} bahas={bahas} terjemahan={terjemahan} />}
      <Link href={kembali} className={btnPrimary}>Kembali ke paket</Link>
    </main>
  );
}
