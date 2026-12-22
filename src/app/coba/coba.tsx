"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { btnPrimary, btnSecondary, card, Icon } from "@/components/ui";
import SoalView, { type Terjemahan } from "@/components/soal-view";
import type { Hasil } from "../app/latihan/actions";
import { jawabCoba } from "./actions";

type Soal = { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null };
const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";

export default function Coba({ soal, terjemahan, wa }: { soal: Soal[]; terjemahan: Record<string, Terjemahan>; wa: string }) {
  const [i, setI] = useState(0);
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [pilih, setPilih] = useState<number | null>(null);
  const [benar, setBenar] = useState(0);
  const [selesai, setSelesai] = useState(false);
  const [tampilTerj, setTampilTerj] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [ulang, setUlang] = useState<(() => void) | null>(null);

  const shell = "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg";
  const back = (
    <Link href="/" aria-label="Kembali ke beranda" className="inline-flex min-h-touch-min min-w-touch-min items-center justify-center rounded-md border-2 border-b-4 border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest">
      <Icon name="arrow_back" className="text-[20px]" />
    </Link>
  );

  if (soal.length === 0)
    return (
      <div className={shell}>
        <div>{back}</div>
        <p className={`text-body-md ${redup}`}>Soal coba gratis belum tersedia.</p>
      </div>
    );

  if (selesai) {
    const pesan = encodeURIComponent(`Halo admin, saya sudah mencoba ${soal.length} soal gratis (skor ${benar}/${soal.length}). Saya ingin ikut belajar penuh.`);
    return (
      <div className={`${shell} justify-center`}>
        <section className={`${card} flex flex-col items-center gap-gutter-md text-center`}>
          <Icon name="emoji_events" className="text-[40px] text-warning-amber" />
          <p className="font-label text-label-md">Coba gratis selesai</p>
          <p className="font-headline text-headline-lg tabular-nums">{benar} / {soal.length}</p>
          <p className={`text-body-md ${redup}`}>Untuk paket lengkap, simulasi, dan kartu hafalan, hubungi admin.</p>
        </section>
        {wa && (
          <a href={`https://wa.me/${wa}?text=${pesan}`} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
            Hubungi admin via WhatsApp
          </a>
        )}
        <Link href="/login" className={btnSecondary}>Sudah punya akun? Masuk</Link>
      </div>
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
  const persen = Math.round(((i + (hasil ? 1 : 0)) / soal.length) * 100);
  return (
    <div className={`${shell} justify-between`}>
      <header className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          {back}
          <div className="flex flex-col items-center">
            <span className="font-title text-title-md tabular-nums">Soal {i + 1}/{soal.length}</span>
            <span className={`font-label text-label-sm ${redup}`}>Coba gratis</span>
          </div>
          <span className="min-w-touch-min" />
        </div>
        <div className="h-3.5 w-full overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container" role="progressbar" aria-label="Kemajuan soal" aria-valuenow={i + (hasil ? 1 : 0)} aria-valuemin={0} aria-valuemax={soal.length}>
          <div className="h-full rounded-full bg-light-primary transition-all duration-200 dark:bg-dark-primary" style={{ width: `${persen}%` }} />
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-gutter-md">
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
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
        {hasil?.penjelasan && (
          <aside aria-label="Penjelasan singkat" className="flex flex-col gap-gutter-xs rounded-md border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm">
              <Icon name="info" className="text-[16px] text-light-primary dark:text-dark-primary" /> Catatan ringkas
            </span>
            <p className={`text-body-md ${redup}`}>{hasil.penjelasan}</p>
          </aside>
        )}
      </main>

      <footer className="pt-gutter-sm">
        {hasil ? (
          <button onClick={lanjut} className={btnPrimary}>
            <span>{i + 1 < soal.length ? "Soal berikutnya" : "Lihat skor"}</span>
            <Icon name="arrow_forward" className="text-[20px]" />
          </button>
        ) : (
          <button disabled className={btnSecondary}>Pilih satu jawaban</button>
        )}
      </footer>
    </div>
  );
}
