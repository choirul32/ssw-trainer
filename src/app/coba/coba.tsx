"use client";

import Link from "next/link";
import { useState } from "react";
import { SesiBar } from "@/components/sesi";
import { btnPrimary, btnSecondary, card, Chip, Konfeti, muted as redup } from "@/components/ui";
import SoalSesi, { type Soal } from "@/components/soal-sesi";
import type { Terjemahan } from "@/components/soal-view";
import { HARGA, ISI_PAKET, MASA_AKTIF, waAdmin } from "@/lib/harga";
import { jawabCoba } from "./actions";

export default function Coba({ soal, terjemahan, benih: benihAwal }: { soal: Soal[]; terjemahan: Record<string, Terjemahan>; benih: string }) {
  const [benih] = useState(benihAwal); // tetap walau halaman dirender ulang server di tengah sesi
  const [benar, setBenar] = useState(0);
  const [selesai, setSelesai] = useState(false);

  const shell = "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin pb-gutter-lg";

  if (soal.length === 0)
    return (
      <main className={shell}>
        <SesiBar href="/" labelTutup="Keluar dari coba" n={0} total={0} label="Kemajuan coba" />
        <h1 className="font-headline text-headline-md">Coba soal gratis</h1>
        <p className={`text-body-md ${redup}`}>Soal belum tersedia.</p>
      </main>
    );

  if (selesai) {
    const wa = waAdmin(`Halo admin, saya sudah mencoba ${soal.length} soal gratis (skor ${benar}/${soal.length}). Saya ingin ikut belajar penuh.`);
    return (
      <main className={`${shell} justify-center pt-gutter-lg`}>
        <section className="relative flex flex-col items-center gap-gutter-xs text-center">
          <Konfeti />
          <h1 className={`font-label text-label-sm uppercase tracking-wider ${redup}`}>Coba gratis selesai</h1>
          <p className="font-headline text-[56px] leading-[60px] tabular-nums">
            {benar}<span className={`text-[28px] ${redup}`}>/{soal.length}</span>
          </p>
          <p className={`text-body-md ${redup}`}>jawaban benar</p>
        </section>
        <section className={`${card} flex flex-col gap-gutter-md`}>
          <h2 className="font-title text-title-md">Mau lanjut latihan semua paket?</h2>
          <ul className={`flex list-disc flex-col gap-gutter-xs pl-5 text-body-md ${redup}`}>
            {ISI_PAKET.map((x) => <li key={x}>{x}</li>)}
            <li>{HARGA}, aktif {MASA_AKTIF}</li>
          </ul>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={btnPrimary}>Daftar lewat WhatsApp</a>}
        </section>
        <Link href="/login" className={btnSecondary}>Sudah punya akun? Masuk</Link>
      </main>
    );
  }

  return (
    <SoalSesi
      soal={soal}
      terjemahan={terjemahan}
      judul="Coba soal gratis"
      benih={benih}
      jawab={jawabCoba}
      onJawab={(ok) => ok && setBenar((v) => v + 1)}
      onSelesai={() => setSelesai(true)}
      labelAkhir="Lihat skor"
      tutup={{ label: "Keluar dari coba", href: "/" }}
      atas={<div><Chip>Mode coba · jawaban tidak disimpan</Chip></div>}
    />
  );
}
