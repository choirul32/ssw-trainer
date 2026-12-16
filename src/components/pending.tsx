"use client";

import { useEffect, useState } from "react";

export const PESAN_OFFLINE = "Tidak ada koneksi atau server tidak menjawab. Periksa sinyal, lalu coba lagi.";

// true bila `aktif` sudah berlangsung lebih dari `ms` (sinyal lemah).
export function useLambat(aktif: boolean, ms = 5000) {
  const [lambat, setLambat] = useState(false);
  useEffect(() => {
    if (!aktif) return;
    const t = setTimeout(() => setLambat(true), ms);
    return () => {
      clearTimeout(t);
      setLambat(false);
    };
  }, [aktif, ms]);
  return lambat;
}

export function KoneksiLambat({ aktif }: { aktif: boolean }) {
  const lambat = useLambat(aktif);
  if (!aktif || !lambat) return null;
  return <p role="status" className="text-center font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Koneksi lambat…</p>;
}
