"use client";

import { useEffect, useState, useTransition } from "react";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { btnPrimary, muted, Spinner } from "@/components/ui";
import { getar } from "@/lib/getar";
import { nilaiKartu, type Kartu } from "./actions";
import { KartuBalik } from "./kartu-balik";

const btnBelum =
  "w-full min-h-touch-min px-gutter-lg py-gutter-md rounded-md bg-sun border-2 border-b-4 border-sun-shade text-on-sun font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm transition duration-150 hover:brightness-105 active:border-b-2 active:translate-y-[2px] disabled:opacity-60";

// Balik kartu lalu nilai sendiri: geser, tombol, atau panah kiri/kanan. Dipakai halaman Kartu dan sesi harian.
// onMaju dipanggil tiap kartu tersimpan; onSelesai setelah kartu terakhir (melempar error = bisa diulang).
export default function KartuSesi({ kartu, onMaju, onSelesai }: {
  kartu: Kartu[];
  onMaju: (hafal: boolean) => void;
  onSelesai: () => Promise<void> | void;
}) {
  const [i, setI] = useState(0);
  const [terbuka, setTerbuka] = useState(false);
  const [dinilai, setDinilai] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ulang, setUlang] = useState<(() => void) | null>(null);
  const [pending, start] = useTransition();
  const k = kartu[i];

  const selesai = () =>
    start(async () => {
      setError(null);
      setUlang(null);
      try {
        await onSelesai();
      } catch {
        setError(PESAN_OFFLINE);
        setUlang(() => selesai);
      }
    });

  const nilai = (hafal: boolean) => {
    if (!terbuka || pending || dinilai !== null) return;
    setDinilai(hafal);
    getar(hafal ? 10 : 6);
    start(async () => {
      setError(null);
      setUlang(null);
      try {
        const r = await nilaiKartu(k.term_id, hafal);
        if (!r.ok) {
          setDinilai(null);
          return setError(r.error ?? "Gagal.");
        }
      } catch {
        setDinilai(null);
        return setError(PESAN_OFFLINE);
      }
      onMaju(hafal);
      if (i + 1 >= kartu.length) return selesai();
      setI(i + 1);
      setTerbuka(false);
      setDinilai(null);
    });
  };

  // Dipasang ulang tiap render: selalu memakai kartu dan keadaan terbaru.
  useEffect(() => {
    const panah = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") nilai(e.key === "ArrowRight");
    };
    window.addEventListener("keydown", panah);
    return () => window.removeEventListener("keydown", panah);
  });

  return (
    <>
      <div className="flex flex-1 flex-col gap-gutter-md">
        <KartuBalik
          key={k.term_id} k={k} terbuka={terbuka} onBalik={() => setTerbuka(true)} onNilai={nilai} dinilai={dinilai}
          fokus={i > 0} tumpuk={i + 1 < kartu.length}
        />
        <p className={`text-center text-body-md ${muted}`}>{terbuka ? "Geser kanan bila hafal, kiri bila belum" : "Ingat artinya, lalu ketuk kartu"}</p>
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
      </div>
      <footer className="sticky bottom-0 z-10 -mx-page-margin -mb-gutter-lg grid grid-cols-2 gap-gutter-md border-t-2 border-light-outline-variant bg-light-background px-page-margin pt-gutter-md pb-aman dark:border-dark-outline-variant dark:bg-dark-background">
        <button type="button" onClick={() => nilai(false)} disabled={!terbuka || pending} className={btnBelum}>
          {pending && dinilai === false && <Spinner />}Belum
        </button>
        <button type="button" onClick={() => nilai(true)} disabled={!terbuka || pending} className={btnPrimary}>
          {pending && dinilai === true && <Spinner />}Hafal
        </button>
      </footer>
    </>
  );
}
