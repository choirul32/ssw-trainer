"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DeretHari from "@/components/deret-hari";
import Peternakan from "@/components/peternakan";
import { btnPrimary, muted } from "@/components/ui";
import { fokusMasuk } from "@/lib/fokus";
import { Furigana } from "@/lib/furigana";
import { getar } from "@/lib/getar";
import { kabarTumbuh } from "@/lib/ternak";
import { kalimatHasil } from "./jeda";
import type { AkhirBabak, Babak } from "./muat";
import type { HasilBabak } from "./sesi";

const TAMPIL = 8;

// Akhir sesi harian: streak bertambah + yang dikuasai hari ini. Sesi tambahan (posisi null) tidak menambah streak.
export default function Akhir({ babak, tutup, hasil }: { babak: Babak; tutup: AkhirBabak; hasil: HasilBabak }) {
  const { streak, capaian } = tutup;
  const naik = tutup.tercapai && streak > babak.streak;
  const [angka, setAngka] = useState(naik ? babak.streak : streak);
  useEffect(() => {
    if (!naik) return;
    getar([15, 60, 15]);
    const t = setTimeout(() => setAngka(streak), 900);
    return () => clearTimeout(t);
  }, [naik, streak]);

  const judul = babak.posisi ? "Sesi harian selesai" : "Sesi tambahan selesai";
  const kabar = naik ? kabarTumbuh(streak)
    : tutup.tercapai ? "Target hari ini sudah tercapai. Sampai besok!"
    : "Semua kartu dan soal untuk hari ini sudah dikerjakan. Kartu berikutnya muncul besok.";
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <Peternakan
        streak={streak} streakLama={babak.streak} suasana={babak.suasana} girang className="h-[260px]"
        isi={1} isiLama={babak.posisi ? (babak.posisi.ke - 1) / babak.posisi.dari : 1}
      />
      <div className="relative -mt-5 flex flex-1 flex-col gap-gutter-xl rounded-t-[24px] bg-light-background px-page-margin pt-gutter-xl pb-aman dark:bg-dark-background">
        <div className="flex flex-col gap-gutter-xs">
          <h1 ref={fokusMasuk} tabIndex={-1} className={`font-label text-label-lg outline-hidden ${muted}`}>{judul}<span className="sr-only">. Streak {streak} hari.</span></h1>
          <p aria-hidden="true" className="flex items-baseline gap-gutter-md font-headline">
            <span key={angka} className={`text-[72px] font-extrabold leading-[72px] tracking-tight tabular-nums ${naik && angka === streak ? "animate-muncul" : ""}`}>{angka}</span>
            <span className="text-headline-md">hari beruntun</span>
          </p>
          <p className="text-body-lg">{kabar}</p>
          <p className={`text-body-md ${muted}`}>{babak.posisi ? "Babak ini: " : ""}{kalimatHasil(babak, hasil)}.</p>
        </div>

        <DeretHari hari={tutup.hari} baru={naik} />

        <section aria-labelledby="kuasai">
          <h2 id="kuasai" className="font-title text-title-lg">Yang kamu kuasai hari ini</h2>
          {capaian.length === 0 && <p className={`text-body-md ${muted}`}>Belum ada yang baru. Yang belum hafal akan muncul lagi.</p>}
          <ul className="divide-y-2 divide-light-outline-variant dark:divide-dark-outline-variant">
            {capaian.slice(0, TAMPIL).map((c, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-gutter-md py-gutter-sm">
                <span lang="ja" className="font-jp text-title-lg leading-9"><Furigana text={c.teks} /></span>
                <span className={`text-body-md ${muted}`}>{c.jenis === "istilah" ? `${c.arti}, baru hafal` : "dulu salah, sekarang benar"}</span>
              </li>
            ))}
          </ul>
          {capaian.length > TAMPIL && <p className={`pt-gutter-sm text-body-md ${muted}`}>dan {capaian.length - TAMPIL} lainnya.</p>}
        </section>

        <Link href="/app" className={`${btnPrimary} mt-auto min-h-14`}>Kembali ke beranda</Link>
      </div>
    </main>
  );
}
