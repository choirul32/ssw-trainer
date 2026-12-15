"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { btnPrimary, btnSecondary, card, ErrorNote, Icon } from "@/components/ui";
import { jawab, mulaiLatihan, selesaiLatihan, type Hasil } from "../actions";

type Soal = { id: string; teks_ja: string; opsi: string[] };

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const huruf = (n: number) => String.fromCharCode(65 + n);

export default function Kuis({ packageId, judul, soal }: { packageId: string; judul: string; soal: Soal[] }) {
  const [attempt, setAttempt] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [pilih, setPilih] = useState<number | null>(null);
  const [skor, setSkor] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const mulai = () =>
    start(async () => {
      setError(null);
      const r = await mulaiLatihan(packageId);
      if (r.id) setAttempt(r.id);
      else setError(r.error ?? "Gagal.");
    });

  const pilihJawaban = (n: number) =>
    start(async () => {
      if (!attempt || hasil) return;
      setError(null);
      setPilih(n);
      const r = await jawab(attempt, soal[i].id, n);
      if (r.hasil) setHasil(r.hasil);
      else {
        setPilih(null);
        setError(r.error ?? "Gagal.");
      }
    });

  const lanjut = () =>
    start(async () => {
      if (i + 1 < soal.length) {
        setI(i + 1);
        setHasil(null);
        setPilih(null);
        return;
      }
      const r = await selesaiLatihan(attempt!);
      if (r.skor !== undefined) setSkor(r.skor);
      else setError(r.error ?? "Gagal.");
    });

  const shell = "mx-auto flex min-h-screen w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg";
  const back = (
    <Link
      href="/app/paket"
      aria-label="Kembali ke Paket"
      className="inline-flex min-h-touch-min min-w-touch-min items-center justify-center rounded-md border-2 border-b-4 border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest"
    >
      <Icon name="arrow_back" className="text-[20px]" />
    </Link>
  );

  if (soal.length === 0)
    return (
      <div className={shell}>
        <div>{back}</div>
        <p className={`text-body-md ${redup}`}>Paket ini belum punya soal.</p>
      </div>
    );

  if (skor !== null)
    return (
      <div className={`${shell} justify-center`}>
        <section className={`${card} flex flex-col items-center gap-gutter-md text-center`}>
          <Icon name="emoji_events" className="text-[40px] text-warning-amber" />
          <p className="font-label text-label-md">Latihan selesai</p>
          <p className="font-headline text-headline-lg tabular-nums">{skor} / {soal.length}</p>
          <p className={`text-body-md ${redup}`}>{judul}</p>
        </section>
        <Link href="/app/paket" className={btnPrimary}>Kembali ke paket</Link>
      </div>
    );

  if (!attempt)
    return (
      <div className={shell}>
        <div>{back}</div>
        <section className={`${card} flex flex-col gap-gutter-md`}>
          <h1 className="font-headline text-headline-md">{judul}</h1>
          <p className={`text-body-md ${redup}`}>{soal.length} soal. Kunci jawaban muncul setelah Anda menjawab.</p>
        </section>
        {error && <ErrorNote>{error}</ErrorNote>}
        <button onClick={mulai} disabled={pending} className={btnPrimary}>
          <Icon name="play_arrow" className="text-[20px]" /> Mulai sesi
        </button>
      </div>
    );

  const s = soal[i];
  const persen = Math.round(((i + (hasil ? 1 : 0)) / soal.length) * 100);
  return (
    <div className={`${shell} justify-between`}>
      <header className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          {back}
          <div className="flex flex-col items-center">
            <span className="font-title text-title-md tabular-nums">Soal {i + 1}/{soal.length}</span>
            <span className={`font-label text-label-sm ${redup}`}>{judul}</span>
          </div>
          <span className="min-w-touch-min" />
        </div>
        <div
          className="h-3.5 w-full overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container"
          role="progressbar" aria-valuenow={i + (hasil ? 1 : 0)} aria-valuemin={0} aria-valuemax={soal.length}
        >
          <div className="h-full rounded-full bg-light-primary transition-all duration-200 dark:bg-dark-primary" style={{ width: `${persen}%` }} />
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-gutter-md">
        <section aria-label="Pertanyaan ujian" className={card}>
          <p className="font-jp text-jp-question">{s.teks_ja}</p>
        </section>

        <div className="flex flex-col gap-gutter-sm" role="group" aria-label="Pilihan jawaban">
          {s.opsi.map((o, n) => {
            const benar = hasil && n === hasil.kunci;
            const salah = hasil && n === pilih && !hasil.benar;
            const base = "flex min-h-touch-min w-full items-center justify-between gap-gutter-md rounded-md border-2 border-b-4 px-gutter-lg py-gutter-md text-left text-body-md";
            const warna = benar
              ? "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container"
              : salah
                ? "border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container"
                : "border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest transition-all duration-150 hover:bg-light-surface-container-low active:translate-y-[2px] active:border-b-2 dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest dark:hover:bg-dark-surface-container-low";
            return (
              <button key={n} onClick={() => pilihJawaban(n)} disabled={pending || !!hasil} className={`${base} ${warna}`}>
                <span>{huruf(n)}. {o}</span>
                {benar && (
                  <span className="inline-flex shrink-0 items-center gap-gutter-xs font-label text-label-sm">
                    <Icon name="check_circle" className="text-[18px]" /> Benar
                  </span>
                )}
                {salah && (
                  <span className="inline-flex shrink-0 items-center gap-gutter-xs font-label text-label-sm">
                    <Icon name="cancel" className="text-[18px]" /> Kurang tepat
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {error && <ErrorNote>{error}</ErrorNote>}

        {hasil?.penjelasan && (
          <aside aria-label="Penjelasan singkat" className="flex flex-col gap-gutter-xs rounded-md border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm">
              <Icon name="info" className="text-[16px] text-light-primary dark:text-dark-primary" /> Catatan ringkas
            </span>
            <p className={`text-body-md ${redup}`}>{hasil.penjelasan}</p>
          </aside>
        )}
      </main>

      <footer className="pt-gutter-sm">
        {hasil ? (
          <button onClick={lanjut} disabled={pending} className={btnPrimary}>
            <span>{i + 1 < soal.length ? "Soal berikutnya" : "Selesai"}</span>
            <Icon name="arrow_forward" className="text-[20px]" />
          </button>
        ) : (
          <button disabled className={btnSecondary}>Pilih satu jawaban</button>
        )}
      </footer>
    </div>
  );
}
