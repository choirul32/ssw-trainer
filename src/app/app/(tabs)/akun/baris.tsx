"use client";

import { Icon, muted } from "@/components/ui";

const baris = "flex min-h-14 w-full items-center justify-between gap-gutter-md text-left";

export function Saklar({ judul, ket, on, disabled, onChange }: { judul: string; ket?: string; on: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={`${baris} py-gutter-sm`}>
      <span className="flex min-w-0 flex-col">
        <span className="font-title text-title-md">{judul}</span>
        {ket && <span className={`text-body-md ${muted}`}>{ket}</span>}
      </span>
      {/* Area sentuh 44 px, saklar yang terlihat 32 px. */}
      <button
        type="button" role="switch" aria-checked={on} aria-label={judul} disabled={disabled} onClick={() => onChange(!on)}
        className="inline-flex min-h-11 shrink-0 items-center rounded-full disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
      >
        <span className={`relative h-8 w-14 rounded-full transition-colors duration-150 ${on ? "bg-light-primary dark:bg-dark-primary" : "bg-light-outline dark:bg-dark-outline"}`}>
          <span className={`absolute left-1 top-1 size-6 rounded-full bg-white shadow transition-transform duration-150 ${on ? "translate-x-6 dark:bg-dark-on-primary" : ""}`} />
        </span>
      </button>
    </div>
  );
}

// Baris yang membuka lembar: judul + nilai sekarang.
export function BarisLembar({ judul, nilai, onBuka }: { judul: string; nilai: string; onBuka: () => void }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={onBuka}
      className={`${baris} focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary`}>
      <span className="font-title text-title-md">{judul}</span>
      <span className={`inline-flex items-center gap-gutter-xs text-right text-body-md tabular-nums ${muted}`}>
        {nilai} <Icon name="arrow_forward" className="text-[18px]" />
      </span>
    </button>
  );
}
