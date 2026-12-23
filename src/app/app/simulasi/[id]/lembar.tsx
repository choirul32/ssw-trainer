import type { ReactNode } from "react";
import { Lembar } from "@/components/sesi";
import { btnPrimary, btnSecondary, muted, Spinner } from "@/components/ui";

const terisi = "border-light-primary bg-light-primary-container text-light-on-primary-container dark:border-dark-primary dark:bg-dark-primary-container dark:text-dark-on-primary-container";
const belum = "border-light-outline-variant dark:border-dark-outline-variant";

// Grid nomor: terjawab berlatar hijau, soal sekarang bergaris luar.
export function LembarNomor({ buka, onTutup, total, sekarang, kosong, onPilih }: {
  buka: boolean; onTutup: () => void; total: number; sekarang: number; kosong: number[]; onPilih: (n: number) => void;
}) {
  return (
    <Lembar buka={buka} onTutup={onTutup} judul="Lompat ke soal">
      <div className="grid grid-cols-6 gap-gutter-sm">
        {Array.from({ length: total }, (_, k) => k + 1).map((n) => {
          const isi = !kosong.includes(n);
          return (
            <button
              key={n} type="button" onClick={() => onPilih(n)}
              aria-label={`Soal ${n}, ${isi ? "terjawab" : "belum dijawab"}`} aria-current={n === sekarang ? "step" : undefined}
              className={`h-11 rounded-[10px] border-2 font-label text-label-md tabular-nums ${isi ? terisi : belum} ${n === sekarang ? "outline-3 outline-offset-1 outline-light-primary dark:outline-dark-primary" : ""}`}
            >
              {n}
            </button>
          );
        })}
      </div>
      <p aria-hidden="true" className={`flex gap-gutter-md font-label text-label-sm ${muted}`}>
        <span className="inline-flex items-center gap-gutter-xs"><span className={`size-3.5 rounded border-2 ${terisi}`} /> Terjawab</span>
        <span className="inline-flex items-center gap-gutter-xs"><span className={`size-3.5 rounded border-2 ${belum}`} /> Belum</span>
      </p>
    </Lembar>
  );
}

// Konfirmasi selesai: sebut nomor yang masih kosong.
export function LembarSelesai({ buka, onTutup, kosong, sisaMenit, proses, onKosong, onSelesai, children }: {
  buka: boolean; onTutup: () => void; kosong: number[]; sisaMenit: number; proses: boolean; onKosong: () => void; onSelesai: () => void; children: ReactNode;
}) {
  const ada = kosong.length > 0;
  return (
    <Lembar buka={buka} onTutup={onTutup} judul="Selesaikan simulasi?">
      <p className={`text-body-md ${muted}`}>
        {ada ? (
          <><b className="text-light-on-surface dark:text-dark-on-surface">{kosong.length} soal belum dijawab</b> ({kosong.join(", ")}) dan dihitung salah.</>
        ) : "Semua soal sudah dijawab."}{" "}
        Sisa waktu {sisaMenit} menit.
      </p>
      {children}
      <button type="button" onClick={ada ? onKosong : onTutup} className={btnSecondary}>{ada ? "Kembali ke soal kosong" : "Periksa lagi"}</button>
      <button type="button" onClick={onSelesai} disabled={proses} className={btnPrimary}>{proses && <Spinner />}Selesai dan lihat nilai</button>
    </Lembar>
  );
}
