"use client";

import Link from "next/link";
import { useState } from "react";
import { Lembar } from "@/components/sesi";
import { TombolSuara } from "@/components/suara";
import { btnPrimary, Icon, muted } from "@/components/ui";
import { Furigana } from "@/lib/furigana";
import type { Arah, Kartu, Sektor } from "./actions";

type Props = { balik: boolean; arah: Arah; sektor: string | null; daftarSektor: Sektor[] };

const ARAH: { id: Arah; label: string }[] = [
  { id: "kanji_arti", label: "Kanji → arti" },
  { id: "arti_kanji", label: "Arti → kanji" },
  { id: "kanji_furigana", label: "Kanji → furigana" },
];

const href = (sektor: string | null, balik: boolean, arah: Arah = "kanji_arti") => {
  const q = new URLSearchParams();
  if (sektor) q.set("sektor", sektor);
  if (!balik) {
    q.set("mode", "pilihan");
    if (arah !== "kanji_arti") q.set("arah", arah);
  }
  const s = q.toString();
  return s ? `/app/kartu?${s}` : "/app/kartu";
};

// Cara latihan (saklar) + arah & sektor (lembar). Semua lewat URL: server memuat ulang kartu yang sesuai.
export function Pilihan({ balik, arah, sektor, daftarSektor }: Props) {
  const [buka, setBuka] = useState(false);
  const segmen = (aktif: boolean) =>
    `inline-flex min-h-touch-min items-center justify-center rounded-[9px] font-label text-label-md ${aktif
      ? "bg-light-surface-container-lowest text-light-on-surface shadow-sm dark:bg-dark-outline-variant dark:ring-1 dark:ring-dark-outline dark:text-dark-on-surface"
      : muted}`;
  const namaSektor = daftarSektor.find((s) => s.id === sektor)?.nama;
  const adaPilihan = !balik || daftarSektor.length > 1 || !!sektor;
  return (
    <nav aria-label="Pilihan kartu" className="flex flex-col gap-gutter-xs">
      <div className="grid grid-cols-2 gap-1 rounded-[12px] bg-light-surface-container p-1 dark:bg-dark-surface-container" role="group" aria-label="Cara latihan kartu">
        <Link href={href(sektor, true)} aria-current={balik ? "true" : undefined} className={segmen(balik)}>Balik kartu</Link>
        <Link href={href(sektor, false, arah)} aria-current={!balik ? "true" : undefined} className={segmen(!balik)}>Pilihan ganda</Link>
      </div>
      {adaPilihan && (
        <button type="button" onClick={() => setBuka(true)} aria-haspopup="dialog" className={`inline-flex min-h-touch-min items-center gap-gutter-xs self-start font-label text-label-md ${muted}`}>
          <Icon name="tune" className="text-[18px]" />
          <span>
            {!balik && <>{ARAH.find((a) => a.id === arah)?.label} · </>}
            {namaSektor ? <span lang="ja" className="font-jp">{namaSektor}</span> : "Semua sektor"}
          </span>
        </button>
      )}
      <Lembar buka={buka} onTutup={() => setBuka(false)} judul="Atur kartu">
        {!balik && (
          <Grup judul="Arah soal">
            {ARAH.map((a) => <Baris key={a.id} href={href(sektor, false, a.id)} aktif={arah === a.id}>{a.label}</Baris>)}
          </Grup>
        )}
        {daftarSektor.length > 0 && (
          <Grup judul="Sektor">
            <Baris href={href(null, balik, arah)} aktif={!sektor}>Semua sektor</Baris>
            {daftarSektor.map((s) => (
              <Baris key={s.id} href={href(s.id, balik, arah)} aktif={sektor === s.id}>
                <span lang="ja" className="font-jp">{s.nama}</span>
              </Baris>
            ))}
          </Grup>
        )}
        <button type="button" onClick={() => setBuka(false)} className={btnPrimary}>Tutup</button>
      </Lembar>
    </nav>
  );
}

function Grup({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={judul} className="flex flex-col">
      <span className={`font-label text-label-sm ${muted}`}>{judul}</span>
      {children}
    </div>
  );
}

function Baris({ href, aktif, children }: { href: string; aktif: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} aria-current={aktif ? "true" : undefined} className={`flex min-h-12 items-center justify-between border-b-2 border-light-outline-variant text-body-lg dark:border-dark-outline-variant ${aktif ? "font-bold text-light-primary dark:text-dark-primary" : ""}`}>
      <span>{children}</span>
      {aktif && <Icon name="check" className="text-[20px]" />}
    </Link>
  );
}

// Warna mengikuti induk supaya tetap terbaca di panel hijau/merah.
export function Contoh({ ja, id }: { ja: string | null; id: string | null }) {
  if (!ja && !id) return null;
  return (
    <div className="flex flex-col gap-gutter-xs text-left">
      <span className="font-label text-label-sm">Contoh kalimat</span>
      {ja && (
        <div className="flex items-start justify-between gap-gutter-sm">
          <p lang="ja" className="font-jp text-body-lg leading-loose"><Furigana text={ja} /></p>
          <TombolSuara teks={ja} label="Dengarkan contoh kalimat" />
        </div>
      )}
      {id && <p lang="id" className="text-body-md">{id}</p>}
    </div>
  );
}

// Istilah terpanjang 12 huruf: ukuran mengecil supaya muat satu baris di layar 360 px.
const ukuran = (n: number) => (n <= 6 ? "text-[40px] leading-[64px]" : n <= 8 ? "text-[32px] leading-[56px]" : "text-[22px] leading-[44px]");

// samarkan: arah kanji->furigana, bacaan adalah jawaban, jadi disembunyikan sampai dijawab.
export function Istilah({ k, samarkan = false }: { k: Kartu; samarkan?: boolean }) {
  if (k.tanya) return <p lang="id" className="text-center font-headline text-headline-lg">{k.tanya}</p>;
  return (
    <>
      <p lang="ja" className={`text-center font-jp font-bold text-light-ink-jp dark:text-dark-ink-jp ${ukuran(k.kanji.length)}`}>
        {k.furigana && !samarkan ? <ruby>{k.kanji}<rp>(</rp><rt>{k.furigana}</rt><rp>)</rp></ruby> : k.kanji}
      </p>
      {!samarkan && <span className="relative z-10"><TombolSuara teks={k.furigana || k.kanji} label="Dengarkan istilah" /></span>}
    </>
  );
}
