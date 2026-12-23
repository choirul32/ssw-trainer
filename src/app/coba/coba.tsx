"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { SesiBar, UmpanBalik } from "@/components/sesi";
import { btnPrimary, btnSecondary, card, Chip, Icon, Konfeti, muted as redup } from "@/components/ui";
import SoalView, { type Terjemahan } from "@/components/soal-view";
import { urutanOpsi } from "@/lib/acak";
import { TeksCampur } from "@/lib/furigana";
import { HARGA, ISI_PAKET, MASA_AKTIF, waAdmin } from "@/lib/harga";
import type { Hasil } from "../app/latihan/actions";
import { jawabCoba } from "./actions";

type Soal = { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null };

export default function Coba({ soal, terjemahan, benih: benihAwal }: { soal: Soal[]; terjemahan: Record<string, Terjemahan>; benih: string }) {
  const [benih] = useState(benihAwal); // tetap walau halaman dirender ulang server di tengah sesi
  const [i, setI] = useState(0);
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [pilih, setPilih] = useState<number | null>(null);
  const [benar, setBenar] = useState(0);
  const [selesai, setSelesai] = useState(false);
  const [tampilTerj, setTampilTerj] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [ulang, setUlang] = useState<(() => void) | null>(null);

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

  const pilihJawaban = (n: number) =>
    start(async () => {
      if (hasil) return;
      setError(null);
      setUlang(null);
      setPilih(n);
      try {
        const r = await jawabCoba(soal[i].id, n);
        if (r.hasil) {
          setHasil(r.hasil);
          if (r.hasil.benar) setBenar((v) => v + 1);
        } else {
          setPilih(null);
          setError(r.error ?? "Gagal.");
        }
      } catch {
        setPilih(null);
        setError(PESAN_OFFLINE);
        setUlang(() => () => pilihJawaban(n));
      }
    });

  const lanjut = () => {
    if (i + 1 >= soal.length) return setSelesai(true);
    setI(i + 1);
    setHasil(null);
    setPilih(null);
    setTampilTerj(false);
  };

  const s = soal[i];
  return (
    <div className={shell}>
      <SesiBar href="/" labelTutup="Keluar dari coba" n={i + (hasil ? 1 : 0)} total={soal.length} label="Kemajuan coba" />

      <main className="flex flex-1 flex-col gap-gutter-md">
        <h1 className="sr-only">Coba soal gratis</h1>
        <div><Chip>Mode coba · jawaban tidak disimpan</Chip></div>
        <SoalView
          nomor={i + 1}
          teks={s.teks_ja}
          gambar={s.gambar_url}
          opsi={s.opsi}
          urutan={urutanOpsi(s.opsi, `${benih}:${s.id}`)}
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
      </main>

      {hasil && (
        <UmpanBalik benar={hasil.benar}>
          {hasil.penjelasan && <p className="text-body-md"><TeksCampur text={hasil.penjelasan} /></p>}
          <button onClick={lanjut} className={btnPrimary}>
            <span>{i + 1 < soal.length ? "Lanjut" : "Lihat skor"}</span>
            <Icon name="arrow_forward" className="text-[20px]" />
          </button>
        </UmpanBalik>
      )}
    </div>
  );
}
