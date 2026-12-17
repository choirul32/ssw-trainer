import { card, Icon, Spinner } from "@/components/ui";
import { Furigana } from "@/lib/furigana";

export type Terjemahan = { teks: string; opsi: string[] | null };
export type HasilView = { kunci: number; benar: boolean; penjelasan: string | null };

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const huruf = (n: number) => String.fromCharCode(65 + n);

// Tampilan satu soal (tanpa state server) supaya bisa diuji visual dan dipakai ulang oleh mode Simulasi.
export default function SoalView({
  teks, gambar, opsi, terjemahan, tampilTerjemahan, onToggleTerjemahan, hasil, pilih, disabled, menunggu = false, onPilih,
}: {
  teks: string;
  gambar?: string | null;
  opsi: string[];
  terjemahan?: Terjemahan | null;
  tampilTerjemahan: boolean;
  onToggleTerjemahan: () => void;
  hasil: HasilView | null;
  pilih: number | null;
  disabled: boolean;
  menunggu?: boolean;
  onPilih: (n: number) => void;
}) {
  return (
    <>
      <section aria-label="Pertanyaan ujian" className={`${card} flex flex-col gap-gutter-md`}>
        <p lang="ja" className="font-jp text-jp-question">
          <Furigana text={teks} />
        </p>
        {gambar && (
          // Diagram soal (SVG di Storage); latar putih tetap agar terbaca di mode gelap.
          // Ketuk = buka ukuran penuh (teks kecil di diagram bisa di-zoom di HP 360 px).
          <a href={gambar} target="_blank" rel="noopener" className="flex flex-col items-center gap-gutter-xs self-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={gambar} alt="Gambar soal" className="aspect-[4/3] w-full max-w-sm rounded-md bg-white object-contain" />
            <span className={`inline-flex items-center gap-gutter-xs font-label text-label-sm ${redup}`}>
              <Icon name="zoom_in" className="text-[16px]" /> Ketuk gambar untuk memperbesar
            </span>
          </a>
        )}
        {terjemahan && (
          <>
            <button
              type="button"
              onClick={onToggleTerjemahan}
              aria-expanded={tampilTerjemahan}
              className="inline-flex min-h-touch-min items-center gap-gutter-xs self-start rounded-md px-gutter-sm font-label text-label-md text-light-primary dark:text-dark-primary"
            >
              <Icon name="translate" className="text-[20px]" /> {tampilTerjemahan ? "Sembunyikan terjemahan" : "Terjemahan Indonesia"}
            </button>
            {tampilTerjemahan && (
              <div lang="id" className={`flex flex-col gap-gutter-xs border-t-2 border-light-outline-variant pt-gutter-md text-body-md dark:border-dark-outline-variant ${redup}`}>
                <p>{terjemahan.teks}</p>
                {terjemahan.opsi && (
                  <ul className="flex flex-col gap-gutter-xs">
                    {terjemahan.opsi.map((o, n) => (
                      <li key={n}>{huruf(n)}. {o}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <div className="flex flex-col gap-gutter-sm" role="group" aria-label="Pilihan jawaban">
        {opsi.map((o, n) => {
          const benar = hasil && n === hasil.kunci;
          const salah = hasil && n === pilih && !hasil.benar;
          const base = "flex min-h-touch-min w-full items-center justify-between gap-gutter-md rounded-md border-2 border-b-4 px-gutter-lg py-gutter-md text-left text-body-md";
          const terpilih = !hasil && n === pilih;
          const warna = terpilih
            ? "border-light-primary border-b-light-primary bg-light-surface-container-low dark:border-dark-primary dark:border-b-dark-primary dark:bg-dark-surface-container-low"
            : benar
            ? "animate-pantul border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container"
            : salah
              ? "animate-getar border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container"
              : "border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest transition-all duration-150 hover:bg-light-surface-container-low active:translate-y-[2px] active:border-b-2 dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest dark:hover:bg-dark-surface-container-low";
          return (
            <button key={n} onClick={() => onPilih(n)} disabled={disabled || !!hasil} className={`${base} ${warna} ${menunggu && n !== pilih ? "opacity-50" : ""}`}>
              <span lang="ja" className="font-jp">{huruf(n)}. <Furigana text={o} /></span>
              {menunggu && n === pilih && <Spinner />}
              {benar && (
                <span className="inline-flex shrink-0 items-center gap-gutter-xs font-label text-label-sm">
                  <Icon name="check_circle" className="text-[18px]" /> Benar
                </span>
              )}
              {salah && (
                <span className="inline-flex shrink-0 items-center gap-gutter-xs font-label text-label-sm">
                  <Icon name="cancel" className="text-[18px]" /> Kurang tepat
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">{hasil ? (hasil.benar ? "Benar" : "Kurang tepat") : ""}</p>
    </>
  );
}
