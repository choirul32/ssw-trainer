"use client";

import { useEffect, useState } from "react";
import type { Bahas } from "@/components/butir-bahas";
import SoalSesi, { type Soal } from "@/components/soal-sesi";
import type { Terjemahan } from "@/components/soal-view";

// Ulangan soal yang salah. Kunci sudah dibuka server (attempt selesai), jadi dinilai di sini
// dan tidak dikirim: skor paket dan statistik harian tidak berubah.
export default function Ulangan({ butir, terjemahan, onTutup }: {
  butir: { s: Soal; b: Bahas; no: number }[];
  terjemahan: Record<string, Terjemahan>;
  onTutup: (benar: string[]) => void;
}) {
  const [benih] = useState(() => String(Math.random())); // urutan opsi baru tiap ulangan
  const [benar, setBenar] = useState<string[]>([]);
  useEffect(() => { window.scrollTo(0, 0); }, []); // kurung wajib: di Chrome baru scrollTo mengembalikan Promise

  return (
    <SoalSesi
      soal={butir.map((x) => x.s)}
      terjemahan={terjemahan}
      judul="Ulangi soal yang salah"
      benih={benih}
      nomor={(i) => butir[i].no}
      jawab={async (id, n) => {
        const { b } = butir.find((x) => x.s.id === id)!;
        return { hasil: { kunci: b.kunci, benar: n === b.kunci, penjelasan: b.penjelasan } };
      }}
      onJawab={(ok, _, id) => ok && setBenar((v) => [...v, id])}
      onSelesai={() => onTutup(benar)}
      tutup={{ label: "Kembali ke hasil", onTutup: () => onTutup(benar) }}
    />
  );
}
