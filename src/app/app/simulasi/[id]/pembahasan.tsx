"use client";

import { useState } from "react";
import { ButirBahas, statusBahas, type Bahas } from "@/components/butir-bahas";
import type { Terjemahan } from "@/components/soal-view";
import { muted } from "@/components/ui";

type Soal = { id: string; teks_ja: string; opsi: string[] };
type Saring = "semua" | "salah" | "kosong";

// Pembahasan setelah simulasi selesai (dari RPC attempt_review). Dibuka di soal yang salah; semua soal tetap bisa dilihat.
export default function Pembahasan({ soal, bahas, terjemahan }: { soal: Soal[]; bahas: Bahas[]; terjemahan: Record<string, Terjemahan> }) {
  const per = new Map(bahas.map((b) => [b.question_id, b]));
  const daftar = soal.flatMap((s, i) => {
    const b = per.get(s.id);
    if (!b) return [];
    return [{ s, b, no: i + 1, status: statusBahas(b) }];
  });
  const jumlah = (x: Saring) => (x === "semua" ? daftar.length : daftar.filter((d) => d.status === x).length);
  const [saring, setSaring] = useState<Saring>(() => (jumlah("salah") ? "salah" : jumlah("kosong") ? "kosong" : "semua"));

  return (
    <section aria-label="Pembahasan" className="flex flex-col gap-gutter-sm">
      <h2 className="font-title text-title-md">Pembahasan</h2>
      <div role="group" aria-label="Saring pembahasan" className="grid grid-cols-3 gap-gutter-xs rounded-md bg-light-surface-container p-gutter-xs dark:bg-dark-surface-container">
        {(["semua", "salah", "kosong"] as const).map((x) => (
          <button
            key={x} type="button" onClick={() => setSaring(x)} aria-pressed={saring === x} disabled={jumlah(x) === 0}
            className={`min-h-touch-min rounded-[9px] font-label text-label-md capitalize tabular-nums disabled:opacity-60 ${saring === x ? "bg-light-surface-container-lowest shadow-sm dark:bg-dark-surface-container-lowest" : muted}`}
          >
            {x} {jumlah(x)}
          </button>
        ))}
      </div>
      {daftar.filter((d) => saring === "semua" || d.status === saring).map(({ s, b, no }) => (
        <ButirBahas key={s.id} s={s} b={b} no={no} terjemahan={terjemahan[s.id]} />
      ))}
    </section>
  );
}
