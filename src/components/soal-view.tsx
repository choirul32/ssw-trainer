import { useEffect, useRef, type ReactNode } from "react";
import { Chip, Icon, Spinner } from "@/components/ui";
import { fokusMasuk } from "@/lib/fokus";
import { Furigana, TeksCampur } from "@/lib/furigana";

export type Terjemahan = { teks: string; opsi: string[] | null };
export type HasilView = { kunci: number; benar: boolean; penjelasan: string | null };

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const huruf = (n: number) => String.fromCharCode(65 + n);

// Kertas soal ala buku latihan: label 問n, teks bergaris, terjemahan lipat.
// aksi = tombol di pojok kanan bila tanpa terjemahan (simulasi: tanda ragu-ragu).
export function KertasSoal({ nomor, teks, gambar, urutan, pernahSalah = false, terjemahan, tampilTerjemahan = false, onToggleTerjemahan, aksi }: {
  nomor?: number;
  teks: string;
  gambar?: string | null;
  urutan?: number[];
  pernahSalah?: boolean;
  terjemahan?: Terjemahan | null;
  tampilTerjemahan?: boolean;
  onToggleTerjemahan?: () => void;
  aksi?: ReactNode;
}) {
  // Soal pertama setelah "Mulai" dan tiap soal berganti: fokus (dan layar) pindah ke soal itu.
  const ref = useRef<HTMLElement>(null);
  useEffect(() => fokusMasuk(ref.current), [nomor]);
  return (
    <section ref={ref} tabIndex={-1} aria-label={nomor ? `Soal ${nomor}` : "Pertanyaan"} className="flex flex-col gap-gutter-xs rounded-lg border-2 border-light-outline-variant bg-light-paper outline-hidden px-gutter-lg pt-gutter-sm pb-gutter-md dark:border-dark-outline-variant dark:bg-dark-paper">
      <div className="flex min-h-touch-min items-center justify-between gap-gutter-sm">
        {nomor ? (
          <span lang="ja" className="inline-flex items-baseline gap-1 font-jp font-bold text-light-primary dark:text-dark-primary" aria-hidden="true">
            問<span className="text-[22px]">{nomor}</span>
          </span>
        ) : <span />}
        {terjemahan && (
          <button
            type="button"
            onClick={onToggleTerjemahan}
            aria-expanded={tampilTerjemahan}
            className="-mr-gutter-sm inline-flex min-h-touch-min items-center gap-gutter-xs rounded-md px-gutter-sm font-label text-label-md text-light-primary dark:text-dark-primary"
          >
            <Icon name="translate" className="text-[18px]" /> {tampilTerjemahan ? "Tutup terjemahan" : "Terjemahan"}
          </button>
        )}
        {aksi}
      </div>
      {pernahSalah && <div><Chip tone="warn">Pernah salah</Chip></div>}
      <p lang="ja" className="garis-buku font-jp text-jp-question text-light-ink-jp dark:text-dark-ink-jp">
        <Furigana text={teks} />
      </p>
      {gambar && (
        // Diagram soal (SVG di Storage); latar putih tetap agar terbaca di mode gelap. Ketuk = ukuran penuh.
        <a href={gambar} target="_blank" rel="noopener" className="mt-gutter-sm flex flex-col items-center gap-gutter-xs self-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={gambar} alt="Gambar soal" className="aspect-[4/3] w-full max-w-sm rounded-md bg-white object-contain" />
          <span className={`inline-flex min-h-8 items-center gap-gutter-xs font-label text-label-sm ${redup}`}>
            <Icon name="zoom_in" className="text-[16px]" /> Ketuk gambar untuk memperbesar
          </span>
        </a>
      )}
      {terjemahan && tampilTerjemahan && (
        <div lang="id" className={`mt-gutter-sm flex animate-muncul flex-col gap-gutter-xs border-t-2 border-dashed border-light-outline-variant pt-gutter-sm text-body-md dark:border-dark-outline-variant ${redup}`}>
          <p><TeksCampur text={terjemahan.teks} /></p>
          {terjemahan.opsi && (
            <ul className="flex flex-col gap-gutter-xs">
              {(urutan ?? terjemahan.opsi.map((_, n) => n)).map((n, posisi) => <li key={n}>{huruf(posisi)}. <TeksCampur text={terjemahan.opsi?.[n] ?? ""} /></li>)}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

// Daftar opsi A-D + status benar/salah. Dipakai SoalView dan kartu pilihan ganda (opsi arti = lang id).
// urutan = indeks opsi asli sesuai posisi tampil; pilih, kunci, dan onPilih selalu memakai indeks asli.
export function DaftarOpsi({ opsi, urutan, hasil, pilih, disabled, menunggu = false, onPilih, lang = "ja", label = "Pilihan jawaban" }: {
  opsi: string[];
  urutan?: number[];
  hasil: Pick<HasilView, "kunci" | "benar"> | null;
  pilih: number | null;
  disabled: boolean;
  menunggu?: boolean;
  onPilih: (n: number) => void;
  lang?: "ja" | "id";
  label?: string;
}) {
  return (
      <div className="flex flex-col gap-gutter-sm" role="group" aria-label={label}>
        {(urutan ?? opsi.map((_, n) => n)).map((n, posisi) => {
          const o = opsi[n];
          const benar = !!hasil && n === hasil.kunci;
          const salah = !!hasil && n === pilih && !hasil.benar;
          const terpilih = !hasil && n === pilih;
          const redupkan = (!!hasil && !benar && !salah) || (menunggu && n !== pilih);
          const warna = benar
            ? "animate-pantul border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container"
            : salah
              ? "animate-getar border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container"
              : terpilih
                ? "border-light-primary bg-light-primary-container dark:border-dark-primary dark:bg-dark-primary-container"
                : "border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest transition duration-150 hover:bg-light-surface-container-low active:translate-y-[2px] active:border-b-2 dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest dark:hover:bg-dark-surface-container-low";
          const kotak = benar
            ? "bg-light-success text-light-on-success dark:bg-dark-success dark:text-dark-on-success"
            : salah
              ? "bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-on-error"
              : terpilih
                ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                : "bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant";
          return (
            <button
              key={n}
              type="button"
              data-kunci={benar || undefined} // dicari UmpanBalik untuk digulir ke atas panel
              // aria-disabled, bukan disabled: tombol yang baru ditekan tidak kehilangan fokus keyboard.
              onClick={() => { if (!disabled && !hasil) onPilih(n); }}
              aria-disabled={disabled || !!hasil || undefined}
              aria-pressed={terpilih || undefined}
              className={`flex min-h-14 w-full items-center gap-gutter-md rounded-md border-2 border-b-4 px-gutter-md py-gutter-sm text-left ${warna} ${redupkan ? "opacity-70" : ""}`}
            >
              <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-[10px] font-label text-label-md ${kotak}`}>{huruf(posisi)}</span>
              <span className="sr-only">{huruf(posisi)}.</span>
              {lang === "ja"
                ? <span lang="ja" className="flex-1 font-jp font-medium text-[17px] leading-8"><Furigana text={o} /></span>
                : <span lang="id" className="flex-1 text-body-lg">{o}</span>}
              {menunggu && n === pilih && <Spinner />}
              {benar && <span className="inline-flex shrink-0 items-center gap-gutter-xs font-label text-label-sm"><Icon name="check_circle" className="text-[18px]" /> Benar</span>}
              {salah && <span className="inline-flex shrink-0 items-center gap-gutter-xs font-label text-label-sm"><Icon name="cancel" className="text-[18px]" /> Salah</span>}
            </button>
          );
        })}
      </div>
  );
}

// Tampilan satu soal (tanpa state server): dipakai Latihan, Harian, Simulasi, Coba.
export default function SoalView({
  nomor, teks, gambar, opsi, urutan, pernahSalah, terjemahan, tampilTerjemahan, onToggleTerjemahan, aksi, hasil, pilih, disabled, menunggu = false, onPilih,
}: {
  nomor?: number;
  teks: string;
  gambar?: string | null;
  opsi: string[];
  urutan?: number[];
  pernahSalah?: boolean;
  terjemahan?: Terjemahan | null;
  tampilTerjemahan?: boolean;
  onToggleTerjemahan?: () => void;
  aksi?: ReactNode;
  hasil: HasilView | null;
  pilih: number | null;
  disabled: boolean;
  menunggu?: boolean;
  onPilih: (n: number) => void;
}) {
  return (
    <>
      <KertasSoal nomor={nomor} teks={teks} gambar={gambar} urutan={urutan} pernahSalah={pernahSalah} terjemahan={terjemahan} tampilTerjemahan={tampilTerjemahan} onToggleTerjemahan={onToggleTerjemahan} aksi={aksi} />

      <DaftarOpsi opsi={opsi} urutan={urutan} hasil={hasil} pilih={pilih} disabled={disabled} menunggu={menunggu} onPilih={onPilih} />
    </>
  );
}
