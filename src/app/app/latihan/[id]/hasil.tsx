"use client";

import Link from "next/link";
import { useState } from "react";
import AkhirHarian from "@/components/akhir-harian";
import { ButirBahas, type Bahas } from "@/components/butir-bahas";
import type { Soal } from "@/components/soal-sesi";
import type { Terjemahan } from "@/components/soal-view";
import { btnPrimary, btnSecondary, card, Icon, Konfeti, muted } from "@/components/ui";
import { fokusMasuk } from "@/lib/fokus";
import Ulangan from "./ulangan";

// Layar akhir latihan. salah = null: sesi harian (tanpa daftar) atau daftar gagal dimuat.
export default function HasilLatihan({ packageId, harian, kembali, tutupLabel, judul, skor, salah, soal, terjemahan }: {
  packageId: string | null;
  harian: boolean;
  kembali: string;
  tutupLabel: string;
  judul: string;
  skor: number;
  salah: Bahas[] | null;
  soal: Soal[];
  terjemahan: Record<string, Terjemahan>;
}) {
  const [sisa, setSisa] = useState(salah ?? []);
  const [mengulang, setMengulang] = useState(false);
  const [sudahUlang, setSudahUlang] = useState(false);
  const butir = sisa.flatMap((b) => {
    const i = soal.findIndex((s) => s.id === b.question_id);
    return i < 0 ? [] : [{ s: soal[i], b, no: i + 1 }];
  });

  if (mengulang)
    return (
      <Ulangan
        butir={butir}
        terjemahan={terjemahan}
        onTutup={(benar) => {
          setSisa(sisa.filter((b) => !benar.includes(b.question_id)));
          setSudahUlang(true);
          setMengulang(false);
        }}
      />
    );

  const persen = Math.round((skor / soal.length) * 100);
  const siapSimulasi = !harian && packageId && persen >= 80;
  const utamaUlang = butir.length > 0 && !siapSimulasi;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-gutter-lg px-page-margin py-gutter-lg">
      <section className="relative flex flex-col items-center gap-gutter-xs text-center">
        {!sudahUlang && <Konfeti />}
        <h1 ref={sudahUlang ? undefined : fokusMasuk} tabIndex={-1} className={`outline-hidden font-label text-label-sm uppercase tracking-wider ${muted}`}>{judul} · selesai</h1>
        <p className="font-headline text-[56px] leading-[60px] tabular-nums">
          {skor}<span className={`text-[28px] ${muted}`}>/{soal.length}</span>
        </p>
        <p className={`text-body-md ${muted}`}>{persen}% benar</p>
      </section>
      {sudahUlang && (
        // Tombol yang tadi ditekan sudah hilang: fokus pindah ke hasil ulangan.
        <p ref={fokusMasuk} tabIndex={-1} className={`${card} text-body-md outline-hidden`}>
          {butir.length ? `Masih ada ${butir.length} soal yang belum benar.` : "Semua soal yang tadi salah sudah kamu jawab benar."} Skor latihan tetap {skor}/{soal.length}.
        </p>
      )}
      {siapSimulasi ? (
        <section className={`${card} flex flex-col gap-gutter-sm border-light-primary dark:border-dark-primary`}>
          <span className={`font-label text-label-sm uppercase tracking-wider ${muted}`}>Langkah berikutnya</span>
          <h2 className="font-title text-title-md">Coba simulasi paket ini</h2>
          <p className={`text-body-md ${muted}`}>Latihanmu sudah 80% ke atas. Sekarang ukur dengan waktu, nilainya keluar di akhir.</p>
          <Link href={`/app/simulasi/${packageId}`} className={btnPrimary}>Mulai simulasi</Link>
        </section>
      ) : !harian && (
        <p className={`${card} text-body-md ${muted}`}>Ulangi latihan sampai 80% ke atas, lalu coba simulasinya.</p>
      )}
      {!harian && !salah && <p className={`text-center text-body-md ${muted}`}>Daftar soal yang salah belum bisa dimuat. Skormu sudah tersimpan.</p>}
      {butir.length > 0 && (
        <section aria-labelledby="soal-salah" className="flex flex-col gap-gutter-sm">
          <h2 id="soal-salah" className="font-title text-title-md">Soal yang salah</h2>
          {butir.map(({ s, b, no }) => <ButirBahas key={s.id} s={s} b={b} no={no} terjemahan={terjemahan[s.id]} />)}
          <button type="button" onClick={() => setMengulang(true)} className={utamaUlang ? btnPrimary : btnSecondary}>
            <Icon name="play_arrow" className="text-[20px]" /> Ulangi {butir.length} soal yang salah
          </button>
        </section>
      )}
      {harian ? <AkhirHarian /> : <Link href={kembali} className={siapSimulasi || utamaUlang ? btnSecondary : btnPrimary}>{tutupLabel}</Link>}
    </main>
  );
}
