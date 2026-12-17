"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { btnPrimary, btnSecondary, card, Icon, Konfeti, Spinner } from "@/components/ui";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { LaporSoal } from "@/components/lapor-soal";
import SoalView, { type Terjemahan } from "./soal-view";
import { jawab, mulaiLatihan, selesaiLatihan, type Hasil } from "../actions";

type Soal = { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null };

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";

// Indeks soal pertama yang belum dijawab (lanjut sesi yang terbuka).
const awalDari = (soal: Soal[], dijawab: string[] = []) => {
  const k = soal.findIndex((q) => !dijawab.includes(q.id));
  return k < 0 ? Math.max(soal.length - 1, 0) : k;
};

export default function Kuis({ packageId, attemptId, dijawab, kembali = "/app/paket", judul, soal, terjemahan }: { packageId: string | null; attemptId?: string; dijawab?: string[]; kembali?: string; judul: string; soal: Soal[]; terjemahan: Record<string, Terjemahan> }) {
  const [attempt, setAttempt] = useState<string | null>(attemptId ?? null);
  const [i, setI] = useState(() => awalDari(soal, dijawab));
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [pilih, setPilih] = useState<number | null>(null);
  const [skor, setSkor] = useState<number | null>(null);
  const [tampilTerj, setTampilTerj] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [ulang, setUlang] = useState<(() => void) | null>(null);

  const mulai = () =>
    start(async () => {
      setError(null);
      setUlang(null);
      try {
        const r = await mulaiLatihan(packageId!);
        if (r.id) {
          setI(awalDari(soal, r.dijawab));
          setAttempt(r.id);
        } else setError(r.error ?? "Gagal.");
      } catch {
        setError(PESAN_OFFLINE);
        setUlang(() => mulai);
      }
    });

  const pilihJawaban = (n: number) =>
    start(async () => {
      if (!attempt || hasil) return;
      setError(null);
      setUlang(null);
      setPilih(n);
      try {
        const r = await jawab(attempt, soal[i].id, n);
        if (r.hasil) setHasil(r.hasil);
        else {
          setPilih(null);
          setError(r.error ?? "Gagal.");
        }
      } catch {
        setPilih(null);
        setError(PESAN_OFFLINE);
        setUlang(() => () => pilihJawaban(n));
      }
    });

  const lanjut = () =>
    start(async () => {
      if (i + 1 < soal.length) {
        setI(i + 1);
        setHasil(null);
        setPilih(null);
        setTampilTerj(false);
        return;
      }
      setError(null);
      setUlang(null);
      try {
        const r = await selesaiLatihan(attempt!);
        if (r.skor !== undefined) setSkor(r.skor);
        else setError(r.error ?? "Gagal.");
      } catch {
        setError(PESAN_OFFLINE);
        setUlang(() => lanjut);
      }
    });

  const shell = "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg";
  const back = (
    <Link
      href={kembali}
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
        <section className={`${card} relative flex flex-col items-center gap-gutter-md text-center`}>
          <Konfeti />
          <Icon name="emoji_events" className="animate-tumbuh text-[40px] text-warning-amber" />
          <p className="font-label text-label-md">Latihan selesai</p>
          <p className="font-headline text-headline-lg tabular-nums">{skor} / {soal.length}</p>
          <p className={`text-body-md ${redup}`}>{judul}</p>
        </section>
        <Link href={kembali} className={btnPrimary}>{kembali === "/app" ? "Kembali ke beranda" : "Kembali ke paket"}</Link>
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
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
        <button onClick={mulai} disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Icon name="play_arrow" className="text-[20px]" />} Mulai sesi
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
          role="progressbar" aria-label="Kemajuan soal" aria-valuenow={i + (hasil ? 1 : 0)} aria-valuemin={0} aria-valuemax={soal.length}
        >
          <div className="h-full rounded-full bg-light-primary transition-all duration-200 dark:bg-dark-primary" style={{ width: `${persen}%` }} />
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-gutter-md">
        <SoalView
          teks={s.teks_ja}
          gambar={s.gambar_url}
          opsi={s.opsi}
          terjemahan={terjemahan[s.id]}
          tampilTerjemahan={tampilTerj}
          onToggleTerjemahan={() => setTampilTerj((v) => !v)}
          hasil={hasil}
          pilih={pilih}
          disabled={pending}
          menunggu={pending}
          onPilih={pilihJawaban}
        />

        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />

        {hasil?.penjelasan && (
          <aside aria-label="Penjelasan singkat" className="animate-muncul flex flex-col gap-gutter-xs rounded-md border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm">
              <Icon name="info" className="text-[16px] text-light-primary dark:text-dark-primary" /> Catatan ringkas
            </span>
            <p className={`text-body-md ${redup}`}>{hasil.penjelasan}</p>
          </aside>
        )}
        {hasil && <LaporSoal key={s.id} questionId={s.id} />}
      </main>

      <footer className="pt-gutter-sm">
        {hasil ? (
          <button onClick={lanjut} disabled={pending} className={btnPrimary}>
            {pending && <Spinner />}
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
