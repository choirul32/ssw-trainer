"use client";

import ThemeToggle from "@/components/theme-toggle";
import Link from "next/link";
import { useState, useTransition } from "react";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { btnPrimary, btnSecondary, card, ErrorNote, Icon, Konfeti, Spinner } from "@/components/ui";
import { jawabKartu, nilaiKartu, type Arah, type HasilKartu, type Kartu, type Sektor } from "./actions";
import { Contoh, Istilah, Pilihan, redup, shell } from "./kartu-bagian";

type Props = { awal: Kartu[]; error: string | null; balik: boolean; arah: Arah; sektor: string | null; daftarSektor: Sektor[] };

export default function KartuView({ awal, error: errAwal, balik, arah, sektor, daftarSektor }: Props) {
  const [i, setI] = useState(0);
  const [pilih, setPilih] = useState<string | null>(null);
  const [hasil, setHasil] = useState<HasilKartu | null>(null);
  const [terbuka, setTerbuka] = useState(false);
  const [benarTotal, setBenarTotal] = useState(0);
  const [error, setError] = useState<string | null>(errAwal);
  const [pending, start] = useTransition();
  const [nilaiPending, setNilaiPending] = useState<boolean | null>(null);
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
  const pilihan = <Pilihan balik={balik} arah={arah} sektor={sektor} daftarSektor={daftarSektor} />;

  if (awal.length === 0)
    return (
      <div className={shell}>
        <div>{back}</div>
        {pilihan}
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
          <p className={`text-body-md ${redup}`}>{balik ? "kartu hafal" : "jawaban benar"}</p>
        </section>
        <Link href="/app" className={btnPrimary}>Kembali</Link>
      </div>
    );

  const k = awal[i];

  const lanjut = () => {
    setI(i + 1);
    setHasil(null);
    setPilih(null);
    setTerbuka(false);
  };

  const pilihArti = (arti: string) =>
    start(async () => {
      if (hasil) return;
      setError(null);
      setUlang(null);
      setPilih(arti);
      try {
        const r = await jawabKartu(k.term_id, arti, arah);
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

  const nilai = (hafal: boolean) =>
    start(async () => {
      setError(null);
      setUlang(null);
      setNilaiPending(hafal);
      try {
        const r = await nilaiKartu(k.term_id, hafal);
        if (r.ok) {
          if (hafal) setBenarTotal((n) => n + 1);
          lanjut();
        } else setError(r.error ?? "Gagal.");
      } catch {
        setError(PESAN_OFFLINE);
        setUlang(() => () => nilai(hafal));
      } finally {
        setNilaiPending(null);
      }
    });

  const header = (
    <header className="flex items-center justify-between gap-gutter-sm">
      {back}
      <span className="font-title text-title-md tabular-nums">Kartu {i + 1}/{awal.length}</span>
      <ThemeToggle />
    </header>
  );

  if (balik) {
    const sisi = "col-start-1 row-start-1 flex flex-col justify-center gap-gutter-md [backface-visibility:hidden]";
    return (
      <div className={`${shell} justify-between`}>
        {header}
        {i === 0 && !terbuka && pilihan}
        <main className="flex flex-1 flex-col gap-gutter-md">
          <div className="[perspective:1200px]">
            <section
              aria-label="Kartu"
              className={`grid transition-transform duration-500 ease-out [transform-style:preserve-3d] motion-reduce:transition-none ${terbuka ? "[transform:rotateY(180deg)]" : ""}`}
            >
              <div className={`${card} ${sisi} min-h-64`} inert={terbuka}>
                <Istilah k={k} />
              </div>
              <div className={`${card} ${sisi} min-h-64 [transform:rotateY(180deg)]`} inert={!terbuka}>
                <div className="flex flex-col items-center gap-gutter-xs text-center">
                  <p lang="ja" className="font-jp text-title-lg">
                    {k.furigana ? <ruby>{k.kanji}<rp>(</rp><rt>{k.furigana}</rt><rp>)</rp></ruby> : k.kanji}
                  </p>
                  <p lang="id" className="font-headline text-headline-md">{k.arti}</p>
                </div>
                {terbuka && <Contoh ja={k.contoh_ja} id={k.contoh_id} />}
              </div>
            </section>
          </div>
          <GagalNote error={error} onUlang={ulang} />
          <KoneksiLambat aktif={pending} />
        </main>
        <footer className="pt-gutter-sm">
          {!terbuka ? (
            <button onClick={() => setTerbuka(true)} className={btnPrimary}>Balik kartu</button>
          ) : (
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button onClick={() => nilai(false)} disabled={pending} className={btnSecondary}>
                {nilaiPending === false ? <Spinner /> : <Icon name="cancel" className="text-[20px]" />}
                <span>Belum hafal</span>
              </button>
              <button onClick={() => nilai(true)} disabled={pending} className={btnPrimary}>
                {nilaiPending === true ? <Spinner /> : <Icon name="check_circle" className="text-[20px]" />}
                <span>Hafal</span>
              </button>
            </div>
          )}
        </footer>
      </div>
    );
  }

  const base = "flex min-h-touch-min w-full items-center justify-between gap-gutter-md rounded-md border-2 border-b-4 px-gutter-lg py-gutter-md text-left text-body-md";
  const warna = (o: string) => {
    if (!hasil && o === pilih) return "border-light-primary border-b-light-primary bg-light-surface-container-low dark:border-dark-primary dark:border-b-dark-primary dark:bg-dark-surface-container-low";
    if (hasil && o === hasil.jawaban) return "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container";
    if (hasil && o === pilih && !hasil.benar) return "border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container";
    return "border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest";
  };

  return (
    <div className={`${shell} justify-between`}>
      {header}
      {i === 0 && !hasil && pilihan}

      <main className="flex flex-1 flex-col gap-gutter-md">
        <section aria-label="Istilah" className={`${card} flex flex-col gap-gutter-md`}>
          <Istilah k={k} samarkan={arah === "kanji_furigana" && !hasil} />
          {hasil && <Contoh ja={hasil.contoh_ja} id={hasil.contoh_id} />}
        </section>

        <div className="flex flex-col gap-gutter-sm" role="group" aria-label={arah === "kanji_arti" ? "Pilihan arti" : arah === "arti_kanji" ? "Pilihan kanji" : "Pilihan furigana"}>
          {k.opsi.map((o) => (
            <button key={o} onClick={() => pilihArti(o)} disabled={pending || !!hasil} className={`${base} ${warna(o)} ${pending && o !== pilih ? "opacity-50" : ""}`}>
              <span lang={arah === "kanji_arti" ? "id" : "ja"} className={arah === "kanji_arti" ? "" : "font-jp"}>{o}</span>
              {pending && !hasil && o === pilih && <Spinner />}
              {hasil && o === hasil.jawaban && <Icon name="check_circle" className="text-[18px]" />}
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
