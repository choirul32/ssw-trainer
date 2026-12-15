"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { jawab, mulaiLatihan, selesaiLatihan, type Hasil } from "../actions";

type Soal = { id: string; teks_ja: string; opsi: string[] };

export default function Kuis({ packageId, soal }: { packageId: string; soal: Soal[] }) {
  const [attempt, setAttempt] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [pilih, setPilih] = useState<number | null>(null);
  const [skor, setSkor] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const mulai = () =>
    start(async () => {
      const r = await mulaiLatihan(packageId);
      if (r.id) setAttempt(r.id);
      else setError(r.error ?? "Gagal.");
    });

  const pilihJawaban = (n: number) =>
    start(async () => {
      if (!attempt || hasil) return;
      setPilih(n);
      const r = await jawab(attempt, soal[i].id, n);
      if (r.hasil) setHasil(r.hasil);
      else setError(r.error ?? "Gagal.");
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

  if (soal.length === 0) return <p>Paket ini belum punya soal.</p>;

  if (skor !== null)
    return (
      <div className="flex flex-col gap-4">
        <p className="text-2xl font-bold">Skor: {skor} / {soal.length}</p>
        <Link href="/app" className="flex h-12 items-center justify-center rounded border px-4">Kembali</Link>
      </div>
    );

  if (!attempt)
    return (
      <div className="flex flex-col gap-4">
        <p>{soal.length} soal. Kunci jawaban muncul setelah Anda menjawab.</p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button onClick={mulai} disabled={pending} className="h-12 rounded bg-foreground font-medium text-background disabled:opacity-60">
          Mulai
        </button>
      </div>
    );

  const s = soal[i];
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">Soal {i + 1} / {soal.length}</p>
      <p className="text-lg">{s.teks_ja}</p>
      <div className="flex flex-col gap-2">
        {s.opsi.map((o, n) => {
          const warna = !hasil
            ? ""
            : n === hasil.kunci
              ? "border-green-700 bg-green-100 text-green-900"
              : n === pilih
                ? "border-red-700 bg-red-100 text-red-900"
                : "";
          return (
            <button
              key={n}
              onClick={() => pilihJawaban(n)}
              disabled={pending || !!hasil}
              className={`min-h-12 rounded border px-3 py-2 text-left ${warna}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {hasil && (
        <div className="flex flex-col gap-3">
          <p className="font-medium">{hasil.benar ? "Benar" : "Salah"}</p>
          {hasil.penjelasan && <p className="text-sm">{hasil.penjelasan}</p>}
          <button onClick={lanjut} disabled={pending} className="h-12 rounded bg-foreground font-medium text-background disabled:opacity-60">
            {i + 1 < soal.length ? "Berikutnya" : "Selesai"}
          </button>
        </div>
      )}
    </div>
  );
}
