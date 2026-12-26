"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import Peternakan from "@/components/peternakan";
import { btnPrimary, btnSecondary, Icon, muted, Spinner } from "@/components/ui";
import { isiBabak, type Posisi } from "@/lib/babak";
import { fokusMasuk } from "@/lib/fokus";
import { ambilBabak } from "./actions";
import type { Babak } from "./muat";
import type { HasilBabak } from "./sesi";

// Ringkasan babak yang baru dikerjakan, mis. "5 dari 7 kartu hafal, 3 dari 4 soal benar".
export const kalimatHasil = (b: Babak, h: HasilBabak) =>
  [b.kartu.length > 0 && `${h.hafal} dari ${b.kartu.length} kartu hafal`, b.soal.length > 0 && `${h.benar} dari ${b.soal.length} soal benar`].filter(Boolean).join(", ");

export default function Jeda({ babak, posisi, berikut, streak, hasil, onLanjut }: {
  babak: Babak; posisi: Posisi; berikut: Posisi; streak: number; hasil: HasilBabak; onLanjut: (b: Babak) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const selesai = berikut.ke - 1;

  const lanjut = () =>
    start(async () => {
      setError(null);
      try {
        const m = await ambilBabak();
        if ("babak" in m) onLanjut(m.babak);
        else setError(m.pesan);
      } catch {
        setError(PESAN_OFFLINE);
      }
    });

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <Peternakan streak={streak} isi={selesai / berikut.dari} isiLama={(posisi.ke - 1) / posisi.dari} suasana={babak.suasana} girang className="min-h-[260px] flex-1" />
      <div className="relative -mt-5 flex flex-col gap-gutter-lg rounded-t-[24px] bg-light-background px-page-margin pt-gutter-xl pb-aman dark:bg-dark-background">
        <div className="flex flex-col gap-gutter-xs">
          <h1 ref={fokusMasuk} tabIndex={-1} className="font-headline text-[28px] font-extrabold leading-9 outline-hidden">Babak {posisi.ke} selesai</h1>
          <p className="text-body-lg">{posisi.selesai > 0 && "Barusan: "}{kalimatHasil(babak, hasil)}.</p>
          <p className={`text-body-lg ${muted}`}>
            {berikut.dari - selesai === 1 ? "Sedikit lagi bak pakannya penuh." : "Bak pakannya makin terisi."} Berikutnya {isiBabak(berikut)}.
          </p>
        </div>
        <GagalNote error={error} />
        <KoneksiLambat aktif={pending} />
        <div className="flex flex-col gap-gutter-sm">
          <button type="button" onClick={lanjut} disabled={pending} className={`${btnPrimary} min-h-14`}>
            {pending ? <Spinner /> : <Icon name="play_arrow" className="text-[20px]" />} Lanjut ke babak {berikut.ke}
          </button>
          <Link href="/app" className={btnSecondary}>Istirahat dulu</Link>
        </div>
      </div>
    </main>
  );
}
