"use client";

import { useState } from "react";
import { LaporSoal } from "@/components/lapor-soal";
import type { Terjemahan } from "@/components/soal-view";
import { Chip, Icon, muted } from "@/components/ui";
import { Furigana, tanpaFurigana, TeksCampur } from "@/lib/furigana";
import type { Bahas } from "../actions";

type Soal = { id: string; teks_ja: string; opsi: string[] };
type Status = "benar" | "salah" | "kosong";
type Saring = "semua" | "salah" | "kosong";

const CHIP = { benar: ["ok", "Benar"], salah: ["bahaya", "Salah"], kosong: ["netral", "Kosong"] } as const;
const WARNA = {
  ok: "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container",
  salah: "border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container",
};

function Baris({ benar, label, teks }: { benar: boolean; label: string; teks: string }) {
  return (
    <p className={`flex items-center gap-gutter-sm rounded-md border-2 px-gutter-md py-gutter-sm text-body-md ${benar ? WARNA.ok : WARNA.salah}`}>
      <Icon name={benar ? "check_circle" : "cancel"} className="text-[20px]" />
      <span>{label}: <span lang="ja" className="font-jp leading-8"><Furigana text={teks} /></span></span>
    </p>
  );
}

// Pembahasan setelah simulasi selesai (dari RPC attempt_review). Dibuka di soal yang salah; semua soal tetap bisa dilihat.
export default function Pembahasan({ soal, bahas, terjemahan }: { soal: Soal[]; bahas: Bahas[]; terjemahan: Record<string, Terjemahan> }) {
  const per = new Map(bahas.map((b) => [b.question_id, b]));
  const daftar = soal.flatMap((s, i) => {
    const b = per.get(s.id);
    if (!b) return [];
    const status: Status = b.pilihan === null ? "kosong" : b.benar ? "benar" : "salah";
    return [{ s, b, no: i + 1, status }];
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
      {daftar.filter((d) => saring === "semua" || d.status === saring).map(({ s, b, no, status }) => {
        const [tone, label] = CHIP[status];
        return (
          <details key={s.id} className="group rounded-md border-2 border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-gutter-sm px-gutter-md [&::-webkit-details-marker]:hidden">
              <Chip tone={tone}>{label}</Chip>
              <span lang="ja" className="min-w-0 flex-1 truncate font-jp text-body-md"><b>問{no}</b> {tanpaFurigana(s.teks_ja)}</span>
              <Icon name="arrow_forward" className="rotate-90 text-[20px] transition-transform group-open:-rotate-90 motion-reduce:transition-none" />
            </summary>
            <div className="flex flex-col gap-gutter-sm px-gutter-md pb-gutter-md">
              <p lang="ja" className="font-jp font-medium text-[18px] leading-9"><Furigana text={s.teks_ja} /></p>
              {terjemahan[s.id] && <p lang="id" className={`text-body-md ${muted}`}><TeksCampur text={terjemahan[s.id].teks} /></p>}
              {b.pilihan !== null && !b.benar && <Baris benar={false} label="Jawabanmu" teks={s.opsi[b.pilihan]} />}
              <Baris benar label={b.benar ? "Jawabanmu benar" : "Kunci"} teks={s.opsi[b.kunci]} />
              {b.penjelasan && <p className={`text-body-md ${muted}`}><TeksCampur text={b.penjelasan} /></p>}
              <LaporSoal questionId={s.id} />
            </div>
          </details>
        );
      })}
    </section>
  );
}
