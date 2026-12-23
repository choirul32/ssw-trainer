"use client";

import { useState } from "react";
import { Lembar } from "@/components/sesi";
import { btnPrimary, muted } from "@/components/ui";

const MODE = [
  ["Harian", "Tiap hari, kartu lalu soal", "Langsung"],
  ["Latihan", "Belajar satu paket", "Langsung + penjelasan"],
  ["Simulasi", "Ukur kesiapan", "Di akhir, berwaktu"],
  ["Kartu", "Hafalan bebas", "Balik kartu"],
] as const;

// Tombol "Bedanya apa?" + lembar bawah berisi tabel 4 mode.
export default function ModeInfo() {
  const [buka, setBuka] = useState(false);
  const sel = "px-gutter-sm py-gutter-sm text-left align-top";
  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className="min-h-touch-min rounded-md px-gutter-sm font-label text-label-md text-light-primary hover:bg-light-surface-container-low dark:text-dark-primary dark:hover:bg-dark-surface-container"
      >
        Bedanya apa?
      </button>
      <Lembar buka={buka} onTutup={() => setBuka(false)} judul="Empat cara belajar">
        <p className={`text-body-md ${muted}`}>Ikuti urutannya. Kalau bingung mulai dari mana, tekan <b>Lanjutkan</b> di beranda.</p>
        <table className="w-full overflow-hidden rounded-lg border-2 border-separate border-spacing-0 border-light-outline-variant text-body-md dark:border-dark-outline-variant">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <tr className="font-label text-label-sm">
              <th scope="col" className={sel}>Mode</th><th scope="col" className={sel}>Kapan</th><th scope="col" className={sel}>Jawaban</th>
            </tr>
          </thead>
          <tbody>
            {MODE.map(([m, k, j]) => (
              <tr key={m} className="[&>*]:border-t-2 [&>*]:border-light-outline-variant dark:[&>*]:border-dark-outline-variant">
                <th scope="row" className={`${sel} font-bold`}>{m}</th><td className={sel}>{k}</td><td className={sel}>{j}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" onClick={() => setBuka(false)} className={btnPrimary}>Mengerti</button>
      </Lembar>
    </>
  );
}
