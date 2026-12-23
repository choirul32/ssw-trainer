"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { btnPrimary, btnSecondary, card, Icon, Konfeti, Spinner } from "@/components/ui";
import AkhirHarian from "@/components/akhir-harian";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { LaporSoal } from "@/components/lapor-soal";
import { Lembar, SesiBar, UmpanBalik } from "@/components/sesi";
import SoalView, { type Terjemahan } from "@/components/soal-view";
import { TeksCampur } from "@/lib/furigana";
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

  const [berhenti, setBerhenti] = useState(false);
  const harian = kembali === "/app";
  const shell = "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin pb-gutter-lg";
  const tutupLabel = harian ? "Kembali ke beranda" : "Kembali ke paket";

  if (soal.length === 0)
    return (
      <main className={shell}>
        <SesiBar href={kembali} labelTutup={tutupLabel} n={0} total={0} label="Kemajuan soal" />
        <h1 className="font-headline text-headline-md">{judul}</h1>
        <p className={`text-body-md ${redup}`}>Paket ini belum punya soal.</p>
      </main>
    );

  if (skor !== null) {
    const persen = Math.round((skor / soal.length) * 100);
    const siapSimulasi = !harian && packageId && persen >= 80;
    return (
      <main className={`${shell} justify-center pt-gutter-lg`}>
        <section className="relative flex flex-col items-center gap-gutter-xs text-center">
          <Konfeti />
          <h1 className={`font-label text-label-sm uppercase tracking-wider ${redup}`}>{judul} · selesai</h1>
          <p className="font-headline text-[56px] leading-[60px] tabular-nums">
            {skor}<span className={`text-[28px] ${redup}`}>/{soal.length}</span>
          </p>
          <p className={`text-body-md ${redup}`}>{persen}% benar</p>
        </section>
        {siapSimulasi ? (
          <section className={`${card} flex flex-col gap-gutter-sm border-light-primary dark:border-dark-primary`}>
            <span className={`font-label text-label-sm uppercase tracking-wider ${redup}`}>Langkah berikutnya</span>
            <h2 className="font-title text-title-md">Coba simulasi paket ini</h2>
            <p className={`text-body-md ${redup}`}>Latihanmu sudah 80% ke atas. Sekarang ukur dengan waktu, nilainya keluar di akhir.</p>
            <Link href={`/app/simulasi/${packageId}`} className={btnPrimary}>Mulai simulasi</Link>
          </section>
        ) : !harian && (
          <p className={`${card} text-body-md ${redup}`}>Ulangi latihan sampai 80% ke atas, lalu coba simulasinya.</p>
        )}
        {harian ? <AkhirHarian /> : <Link href={kembali} className={siapSimulasi ? btnSecondary : btnPrimary}>{tutupLabel}</Link>}
      </main>
    );
  }

  if (!attempt)
    return (
      <main className={shell}>
        <SesiBar href={kembali} labelTutup={tutupLabel} n={0} total={soal.length} label="Kemajuan soal" />
        <section className={`${card} flex flex-col gap-gutter-sm`}>
          <h1 className="font-headline text-headline-md">{judul}</h1>
          <p className={`text-body-md ${redup}`}>{soal.length} soal. Tiap soal langsung dinilai dan ada penjelasannya. Boleh berhenti kapan saja, jawabanmu tersimpan.</p>
        </section>
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
        <button onClick={mulai} disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Icon name="play_arrow" className="text-[20px]" />} Mulai
        </button>
      </main>
    );

  const s = soal[i];
  const terjawab = i + (hasil ? 1 : 0);
  return (
    <div className={shell}>
      <SesiBar href={kembali} labelTutup="Berhenti" onTutup={() => setBerhenti(true)} n={terjawab} total={soal.length} label={`Kemajuan ${judul}`} />

      <main className="flex flex-1 flex-col gap-gutter-md">
        <h1 className="sr-only">{judul}</h1>
        <SoalView
          nomor={i + 1}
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
        {!hasil && <GagalNote error={error} onUlang={ulang} />}
        <KoneksiLambat aktif={pending} />
      </main>

      {hasil && (
        <UmpanBalik benar={hasil.benar}>
          {hasil.penjelasan && <p className="text-body-md"><TeksCampur text={hasil.penjelasan} /></p>}
          <LaporSoal key={s.id} questionId={s.id} />
          <GagalNote error={error} onUlang={ulang} />
          <button onClick={lanjut} disabled={pending} className={btnPrimary}>
            {pending && <Spinner />}
            <span>{i + 1 < soal.length ? "Lanjut" : "Selesai"}</span>
            <Icon name="arrow_forward" className="text-[20px]" />
          </button>
        </UmpanBalik>
      )}

      <Lembar buka={berhenti} onTutup={() => setBerhenti(false)} judul="Berhenti dulu?">
        <p className={`text-body-md ${redup}`}>
          {terjawab > 0 ? `${terjawab} jawaban sudah tersimpan. Nanti lanjut dari soal ${terjawab + 1 > soal.length ? soal.length : terjawab + 1}.` : "Belum ada jawaban di sesi ini."}
        </p>
        <button type="button" onClick={() => setBerhenti(false)} className={btnPrimary}>Terus mengerjakan</button>
        <Link href={kembali} className={btnSecondary}>Berhenti</Link>
      </Lembar>
    </div>
  );
}
