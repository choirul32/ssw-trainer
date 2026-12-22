"use client";

import { useState } from "react";
import { Lembar } from "@/components/sesi";
import { btnPrimary, btnSecondary, Chip, Icon, muted } from "@/components/ui";

// Kartu paket terkunci: ketuk = lembar penjelasan + tautan perpanjang (bukan halaman mati).
export default function Terkunci({ judul, n, habis, harga, masa, wa }: {
  judul: string;
  n: number;
  habis: string | null;
  harga: string;
  masa: string;
  wa: string;
}) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className="flex flex-col gap-gutter-sm rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-lg text-left opacity-85 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:focus-visible:outline-dark-primary"
      >
        <span className="flex items-start justify-between gap-gutter-sm">
          <span className="font-title text-title-md">{judul}</span>
          <Chip><Icon name="lock" className="text-[14px]" /> Terkunci</Chip>
        </span>
        <span className={`font-label text-label-sm tabular-nums ${muted}`}>{n > 0 && `${n} soal · `}Ketuk untuk cara membuka</span>
      </button>
      <Lembar buka={buka} onTutup={() => setBuka(false)} judul="Paket ini terkunci">
        <p className={`text-body-md ${muted}`}>
          {habis ? `Masa aktif akunmu habis ${habis}. ` : "Paket ini khusus akun aktif. "}
          Aktifkan {harga} untuk {masa}, semua paket terbuka. Riwayat latihanmu tetap tersimpan.
        </p>
        {wa ? (
          <a href={wa} target="_blank" rel="noopener noreferrer" className={btnPrimary}>Hubungi admin lewat WhatsApp</a>
        ) : (
          <p className={`text-body-md ${muted}`}>Hubungi admin yang membuatkan akunmu.</p>
        )}
        <button type="button" onClick={() => setBuka(false)} className={btnSecondary}>Nanti saja</button>
      </Lembar>
    </>
  );
}
