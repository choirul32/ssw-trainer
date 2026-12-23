"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui";

const KUNCI = "ssw-ragu";

// Tanda ragu-ragu hanya pengingat untuk siswa, jadi disimpan di perangkat. Satu kunci saja: simulasi baru menimpa yang lama.
export function useRagu(attempt: string | null) {
  const [ragu, setRagu] = useState<string[]>([]);
  useEffect(() => {
    let ids: string[] = [];
    try {
      const d = JSON.parse(localStorage.getItem(KUNCI) ?? "null");
      if (attempt && d?.attempt === attempt && Array.isArray(d.ids)) ids = d.ids;
    } catch {}
    setRagu(ids);
  }, [attempt]);
  const ganti = (q: string) => {
    const ids = ragu.includes(q) ? ragu.filter((x) => x !== q) : [...ragu, q];
    setRagu(ids);
    try { localStorage.setItem(KUNCI, JSON.stringify({ attempt, ids })); } catch {}
  };
  return [ragu, ganti] as const;
}

export function TombolRagu({ aktif, onGanti }: { aktif: boolean; onGanti: () => void }) {
  return (
    <button
      type="button" onClick={onGanti} aria-pressed={aktif}
      className={`-mr-gutter-sm inline-flex min-h-touch-min items-center gap-gutter-xs rounded-md border-2 px-gutter-sm font-label text-label-md ${aktif
        ? "border-light-warning bg-light-warning-container text-light-on-warning-container dark:border-dark-warning dark:bg-dark-warning-container dark:text-dark-on-warning-container"
        : "border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant"}`}
    >
      <Icon name="flag" className="text-[18px]" /> Ragu-ragu
    </button>
  );
}
