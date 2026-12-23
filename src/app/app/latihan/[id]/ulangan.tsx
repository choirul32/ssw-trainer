"use client";

import { useEffect, useRef, useState } from "react";
import type { Bahas } from "@/components/butir-bahas";
import { SesiBar, UmpanBalik } from "@/components/sesi";
import SoalView, { type Terjemahan } from "@/components/soal-view";
import { btnPrimary, Icon } from "@/components/ui";
import { urutanOpsi } from "@/lib/acak";
import { TeksCampur } from "@/lib/furigana";
import type { Soal } from "./kuis";

// Ulangan soal yang salah. Kunci sudah dibuka server (attempt selesai), jadi dinilai di sini
// dan tidak dikirim: skor paket dan statistik harian tidak berubah.
export default function Ulangan({ butir, terjemahan, onTutup }: {
  butir: { s: Soal; b: Bahas; no: number }[];
  terjemahan: Record<string, Terjemahan>;
  onTutup: (benar: string[]) => void;
}) {
  const [i, setI] = useState(0);
  const [benih] = useState(() => String(Math.random())); // urutan opsi baru tiap ulangan
  const [pilih, setPilih] = useState<number | null>(null);
  const [benar, setBenar] = useState<string[]>([]);
  const [tampilTerj, setTampilTerj] = useState(false);
  const judul = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    judul.current?.focus();
    window.scrollTo(0, 0);
  }, []);

  const { s, b, no } = butir[i];
  const hasil = pilih === null ? null : { kunci: b.kunci, benar: pilih === b.kunci, penjelasan: b.penjelasan };
  const akhir = i + 1 >= butir.length;

  const jawab = (n: number) => {
    setPilih(n);
    if (n === b.kunci) setBenar([...benar, s.id]);
  };
  const lanjut = () => {
    if (akhir) return onTutup(benar);
    setI(i + 1);
    setPilih(null);
    setTampilTerj(false);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin pb-gutter-lg">
      <SesiBar href="" labelTutup="Kembali ke hasil" onTutup={() => onTutup(benar)} n={i + (hasil ? 1 : 0)} total={butir.length} label="Kemajuan ulangan" />
      <main className="flex flex-1 flex-col gap-gutter-md">
        <h1 ref={judul} tabIndex={-1} className="sr-only">Ulangi soal yang salah</h1>
        <SoalView
          nomor={no}
          teks={s.teks_ja}
          gambar={s.gambar_url}
          opsi={s.opsi}
          urutan={urutanOpsi(s.opsi, `${benih}:${s.id}`)}
          terjemahan={terjemahan[s.id]}
          tampilTerjemahan={tampilTerj}
          onToggleTerjemahan={() => setTampilTerj((v) => !v)}
          hasil={hasil}
          pilih={pilih}
          disabled={false}
          onPilih={jawab}
        />
      </main>
      {hasil && (
        <UmpanBalik benar={hasil.benar}>
          {hasil.penjelasan && <p className="text-body-md"><TeksCampur text={hasil.penjelasan} /></p>}
          <button type="button" onClick={lanjut} className={btnPrimary}>
            <span>{akhir ? "Selesai" : "Lanjut"}</span>
            <Icon name="arrow_forward" className="text-[20px]" />
          </button>
        </UmpanBalik>
      )}
    </div>
  );
}
