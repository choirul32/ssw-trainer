"use client";

import ThemeToggle from "@/components/theme-toggle";
import Link from "next/link";
import { useState, useTransition } from "react";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { btnPrimary, btnSecondary, card, ErrorNote, Icon, Konfeti, Spinner } from "@/components/ui";
import { jawabKartu, type HasilKartu, type Kartu } from "./actions";

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const shell = "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg";

export default function KartuView({ awal, error: errAwal }: { awal: Kartu[]; error: string | null }) {
  const [i, setI] = useState(0);
  const [pilih, setPilih] = useState<string | null>(null);
  const [hasil, setHasil] = useState<HasilKartu | null>(null);
  const [benarTotal, setBenarTotal] = useState(0);
  const [error, setError] = useState<string | null>(errAwal);
  const [pending, start] = useTransition();
  const [ulang, setUlang] = useState<(() => void) | null>(null);

  const back = (
    <Link
      href="/app"
      aria-label="Kembali ke Hari ini"
      className="inline-flex min-h-touch-min min-w-touch-min items-center justify-center rounded-md border-2 border-b-4 border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest"
    >
      <Icon name="arrow_back" className="text-[20px]" />
    </Link>
  );

  if (awal.length === 0)
    return (
      <div className={shell}>
        <div>{back}</div>
        {error && <ErrorNote>{error}</ErrorNote>}
        <p className={`text-body-md ${redup}`}>{error ? "" : "Tidak ada kartu untuk hari ini. Kembali lagi besok."}</p>
      </div>
    );

  if (i >= awal.length)
    return (
      <div className={`${shell} justify-center`}>
        <section className={`${card} relative flex flex-col items-center gap-gutter-md text-center`}>
          <Konfeti />
          <Icon name="emoji_events" className="animate-tumbuh text-[40px] text-warning-amber" />
          <p className="font-label text-label-md">Kartu hari ini selesai</p>
          <p className="font-headline text-headline-lg tabular-nums">{benarTotal} / {awal.length}</p>
        </section>
        <Link href="/app" className={btnPrimary}>Kembali</Link>
      </div>
    );

  const k = awal[i];
  const pilihArti = (arti: string) =>
    start(async () => {
      if (hasil) return;
      setError(null);
      setUlang(null);
      setPilih(arti);
      try {
        const r = await jawabKartu(k.term_id, arti);
        if (r.hasil) {
          setHasil(r.hasil);
          if (r.hasil.benar) setBenarTotal((n) => n + 1);
        } else {
          setPilih(null);
          setError(r.error ?? "Gagal.");
        }
      } catch {
        setPilih(null);
        setError(PESAN_OFFLINE);
        setUlang(() => () => pilihArti(arti));
      }
    });

  const lanjut = () => {
    setI(i + 1);
    setHasil(null);
    setPilih(null);
  };

  const base = "flex min-h-touch-min w-full items-center justify-between gap-gutter-md rounded-md border-2 border-b-4 px-gutter-lg py-gutter-md text-left text-body-md";
  const warna = (o: string) => {
    if (!hasil && o === pilih) return "border-light-primary border-b-light-primary bg-light-surface-container-low dark:border-dark-primary dark:border-b-dark-primary dark:bg-dark-surface-container-low";
    if (hasil && o === hasil.arti) return "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container";
    if (hasil && o === pilih && !hasil.benar) return "border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container";
    return "border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest";
  };

  return (
    <div className={`${shell} justify-between`}>
      <header className="flex items-center justify-between gap-gutter-sm">
        {back}
        <span className="font-title text-title-md tabular-nums">Kartu {i + 1}/{awal.length}</span>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col gap-gutter-md">
        <section aria-label="Istilah" className={`${card} flex flex-col items-center gap-gutter-xs text-center`}>
          {k.baru && <span className={`font-label text-label-sm ${redup}`}>Kartu baru</span>}
          <p lang="ja" className="font-jp text-jp-question">
            {k.furigana ? <ruby>{k.kanji}<rp>(</rp><rt>{k.furigana}</rt><rp>)</rp></ruby> : k.kanji}
          </p>
        </section>

        <div className="flex flex-col gap-gutter-sm" role="group" aria-label="Pilihan arti">
          {k.opsi.map((o) => (
            <button key={o} onClick={() => pilihArti(o)} disabled={pending || !!hasil} className={`${base} ${warna(o)} ${pending && o !== pilih ? "opacity-50" : ""}`}>
              <span lang="id">{o}</span>
              {pending && !hasil && o === pilih && <Spinner />}
              {hasil && o === hasil.arti && <Icon name="check_circle" className="text-[18px]" />}
              {hasil && o === pilih && !hasil.benar && <Icon name="cancel" className="text-[18px]" />}
            </button>
          ))}
        </div>
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
      </main>

      <footer className="pt-gutter-sm">
        {hasil ? (
          <button onClick={lanjut} className={btnPrimary}>
            <span>{i + 1 < awal.length ? "Kartu berikutnya" : "Selesai"}</span>
            <Icon name="arrow_forward" className="text-[20px]" />
          </button>
        ) : (
          <button disabled className={btnSecondary}>Pilih satu arti</button>
        )}
      </footer>
    </div>
  );
}
