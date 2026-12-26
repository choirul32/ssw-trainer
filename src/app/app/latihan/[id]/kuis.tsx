"use client";

import { useState, useTransition } from "react";
import { btnPrimary, card, Icon, Spinner } from "@/components/ui";
import type { Bahas } from "@/components/butir-bahas";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { SesiBar } from "@/components/sesi";
import SoalSesi, { type Soal } from "@/components/soal-sesi";
import type { Terjemahan } from "@/components/soal-view";
import { urutkanSoal } from "@/lib/acak";
import { jawab, mulaiLatihan, selesaiLatihan } from "../actions";
import HasilLatihan from "./hasil";

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";

// Indeks soal pertama yang belum dijawab (lanjut sesi yang terbuka).
const awalDari = (soal: Soal[], dijawab: string[] = []) => {
  const k = soal.findIndex((q) => !dijawab.includes(q.id));
  return k < 0 ? Math.max(soal.length - 1, 0) : k;
};

export default function Kuis({ packageId, attemptId, dijawab, kembali = "/app/paket", judul, soal: soalAsli, terjemahan, pernahSalah }: { packageId: string | null; attemptId?: string; dijawab?: string[]; kembali?: string; judul: string; soal: Soal[]; terjemahan: Record<string, Terjemahan>; pernahSalah?: string[] }) {
  const [attempt, setAttempt] = useState<string | null>(attemptId ?? null);
  // Paket: diacak per attempt saat Mulai. Harian: urutan dari server.
  const [soal, setSoal] = useState(soalAsli);
  const [mulaiDari, setMulaiDari] = useState(() => awalDari(soal, dijawab));
  const [akhir, setAkhir] = useState<{ skor: number; salah: Bahas[] | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [ulang, setUlang] = useState<(() => void) | null>(null);

  const harian = kembali === "/app";

  const mulai = () =>
    start(async () => {
      setError(null);
      setUlang(null);
      try {
        const r = await mulaiLatihan(packageId!);
        if (r.id) {
          const urut = urutkanSoal(soalAsli, r.id, r.dijawab);
          setSoal(urut);
          setMulaiDari(awalDari(urut, r.dijawab));
          setAttempt(r.id);
        } else setError(r.error ?? "Gagal.");
      } catch {
        setError(PESAN_OFFLINE);
        setUlang(() => mulai);
      }
    });

  const selesaikan = async () => {
    const r = await selesaiLatihan(attempt!, !harian);
    if (r.skor === undefined) return r.error ?? "Gagal.";
    setAkhir({ skor: r.skor, salah: r.salah ?? null });
  };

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

  if (akhir)
    return <HasilLatihan packageId={packageId} harian={harian} kembali={kembali} tutupLabel={tutupLabel} judul={judul} skor={akhir.skor} salah={akhir.salah} soal={soal} terjemahan={terjemahan} />;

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

  return (
    <SoalSesi
      soal={soal}
      terjemahan={terjemahan}
      judul={judul}
      benih={attempt}
      pernahSalah={pernahSalah}
      mulai={mulaiDari}
      jawab={(id, n) => jawab(attempt, id, n)}
      onSelesai={selesaikan}
      lapor
      tutup={{
        label: "Berhenti",
        href: kembali,
        pesan: (n) => (n > 0 ? `${n} jawaban sudah tersimpan. Nanti lanjut dari soal ${Math.min(n + 1, soal.length)}.` : "Belum ada jawaban di sesi ini."),
      }}
    />
  );
}
