"use client";

import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import AkhirHarian from "@/components/akhir-harian";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { UmpanBalik } from "@/components/sesi";
import { DaftarOpsi } from "@/components/soal-view";
import { btnPrimary, btnSecondary, card, Icon, Konfeti, muted, Spinner } from "@/components/ui";
import { fokusMasuk } from "@/lib/fokus";
import { jawabKartu, nilaiKartu, type Arah, type HasilKartu, type Kartu, type Sektor } from "./actions";
import { Contoh, Istilah, KartuBalik, Pilihan } from "./kartu-bagian";

type Props = { awal: Kartu[]; error: string | null; balik: boolean; arah: Arah; sektor: string | null; daftarSektor: Sektor[]; harian?: boolean };

const LABEL_OPSI: Record<Arah, string> = { kanji_arti: "Pilihan arti", arti_kanji: "Pilihan kanji", kanji_furigana: "Pilihan furigana" };

function Rangka({ sisa, judul = "Kartu istilah", children }: { sisa: number; judul?: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-md px-page-margin pb-gutter-lg">
      <header className="sticky top-0 z-20 -mx-page-margin flex min-h-14 items-center gap-gutter-xs border-b-2 border-light-outline-variant bg-light-background px-gutter-sm dark:border-dark-outline-variant dark:bg-dark-background">
        <Link href="/app" aria-label="Kembali ke beranda" className={`inline-flex size-11 shrink-0 items-center justify-center rounded-md text-[22px] ${muted} hover:bg-light-surface-container dark:hover:bg-dark-surface-container`}>
          <Icon name="arrow_back" />
        </Link>
        <h1 className="flex-1 font-title text-title-md">{judul}</h1>
        {sisa > 0 && <span className={`pr-gutter-sm font-label text-label-md tabular-nums ${muted}`}>{sisa} kartu lagi</span>}
      </header>
      {children}
    </main>
  );
}

export default function KartuView({ awal, error: errAwal, balik, arah, sektor, daftarSektor, harian = false }: Props) {
  const [i, setI] = useState(0);
  const [pilih, setPilih] = useState<number | null>(null);
  const [hasil, setHasil] = useState<HasilKartu | null>(null);
  const [terbuka, setTerbuka] = useState(false);
  const [benarTotal, setBenarTotal] = useState(0);
  const [error, setError] = useState<string | null>(errAwal);
  const [pending, start] = useTransition();
  const [nilaiPending, setNilaiPending] = useState<boolean | null>(null);
  const [ulang, setUlang] = useState<(() => void) | null>(null);

  // Sesi harian: cara dan sektor tidak bisa diganti, karena tautannya keluar dari sesi.
  const judul = harian ? "Sesi harian" : undefined;
  const pilihan = !harian && <Pilihan balik={balik} arah={arah} sektor={sektor} daftarSektor={daftarSektor} />;

  if (awal.length === 0)
    return (
      <Rangka sisa={0}>
        {pilihan}
        <GagalNote error={error} />
        {!error && (
          <section className={`${card} flex flex-col items-center gap-gutter-sm text-center`}>
            <Icon name="check_circle" className="text-[40px] text-light-primary dark:text-dark-primary" />
            <h2 className="font-title text-title-lg">Tidak ada kartu hari ini</h2>
            <p className={`text-body-md ${muted}`}>Semua kartu di pilihan ini sudah dijadwalkan ulang. Kembali lagi besok.</p>
          </section>
        )}
        <Link href="/app" className={btnPrimary}>Kembali ke beranda</Link>
      </Rangka>
    );

  if (i >= awal.length)
    return (
      <Rangka sisa={0} judul={judul}>
        <div className="flex flex-1 flex-col justify-center gap-gutter-lg">
          <section ref={fokusMasuk} tabIndex={-1} aria-label="Hasil kartu" className="outline-hidden relative flex flex-col items-center gap-gutter-xs text-center">
            <Konfeti />
            <p className={`font-label text-label-sm uppercase tracking-wider ${muted}`}>Kartu istilah · selesai</p>
            <p className="font-headline text-[56px] leading-[60px] tabular-nums">
              {benarTotal}<span className={`text-[28px] ${muted}`}>/{awal.length}</span>
            </p>
            <p className={`text-body-md ${muted}`}>{balik ? "kartu hafal" : "jawaban benar"}</p>
          </section>
          {benarTotal < awal.length && (
            <p className={`${card} text-body-md ${muted}`}>Kartu yang {balik ? "belum hafal" : "salah"} akan muncul lagi lebih cepat daripada yang lain.</p>
          )}
          {harian ? <AkhirHarian /> : <Link href="/app" className={btnPrimary}>Kembali ke beranda</Link>}
        </div>
      </Rangka>
    );

  const k = awal[i];

  const lanjut = () => {
    setI(i + 1);
    setHasil(null);
    setPilih(null);
    setTerbuka(false);
  };

  const jawab = (n: number) =>
    start(async () => {
      if (hasil) return;
      setError(null);
      setUlang(null);
      setPilih(n);
      try {
        const r = await jawabKartu(k.term_id, k.opsi[n], arah);
        if (r.hasil) {
          setHasil(r.hasil);
          if (r.hasil.benar) setBenarTotal((x) => x + 1);
        } else {
          setPilih(null);
          setError(r.error ?? "Gagal.");
        }
      } catch {
        setPilih(null);
        setError(PESAN_OFFLINE);
        setUlang(() => () => jawab(n));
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

  if (balik)
    return (
      <Rangka sisa={awal.length - i} judul={judul}>
        {pilihan}
        <div className="flex flex-1 flex-col gap-gutter-md">
          <KartuBalik key={k.term_id} k={k} terbuka={terbuka} onBalik={() => setTerbuka(true)} fokus={i > 0} />
          <GagalNote error={error} onUlang={ulang} />
          <KoneksiLambat aktif={pending} />
        </div>
        <footer className="sticky bottom-0 z-10 -mx-page-margin -mb-gutter-lg grid grid-cols-2 gap-gutter-sm border-t-2 border-light-outline-variant bg-light-background px-page-margin pt-gutter-md pb-aman dark:border-dark-outline-variant dark:bg-dark-background">
          <button type="button" onClick={() => nilai(false)} disabled={!terbuka || pending} className={btnSecondary}>
            {nilaiPending === false && <Spinner />}Belum hafal
          </button>
          <button type="button" onClick={() => nilai(true)} disabled={!terbuka || pending} className={btnPrimary}>
            {nilaiPending === true && <Spinner />}Hafal
          </button>
        </footer>
      </Rangka>
    );

  return (
    <Rangka sisa={awal.length - i}>
      {pilihan}
      <div className="flex flex-1 flex-col gap-gutter-md">
        <section aria-label="Istilah" className="flex min-h-40 flex-col items-center justify-center gap-gutter-xs rounded-lg border-2 border-light-outline-variant bg-light-paper p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-paper">
          {k.baru && <span className={`font-label text-label-sm ${muted}`}>Kartu baru</span>}
          <Istilah k={k} samarkan={arah === "kanji_furigana" && !hasil} />
        </section>
        <DaftarOpsi
          key={k.term_id}
          opsi={k.opsi}
          hasil={hasil && { kunci: k.opsi.indexOf(hasil.jawaban), benar: hasil.benar }}
          pilih={pilih}
          disabled={pending}
          menunggu={pending}
          onPilih={jawab}
          lang={arah === "kanji_arti" ? "id" : "ja"}
          label={LABEL_OPSI[arah]}
        />
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
      </div>
      {hasil && (
        <UmpanBalik benar={hasil.benar}>
          {!hasil.benar && (
            <p className="text-body-md">Jawaban: <b lang={arah === "kanji_arti" ? "id" : "ja"} className={arah === "kanji_arti" ? "" : "font-jp"}>{hasil.jawaban}</b></p>
          )}
          {arah === "kanji_furigana" && <p lang="id" className="text-body-md">Arti: {hasil.arti}</p>}
          <Contoh ja={hasil.contoh_ja} id={hasil.contoh_id} />
          <button type="button" onClick={lanjut} className={btnPrimary}>
            <span>{i + 1 < awal.length ? "Lanjut" : "Selesai"}</span>
            <Icon name="arrow_forward" className="text-[20px]" />
          </button>
        </UmpanBalik>
      )}
    </Rangka>
  );
}
