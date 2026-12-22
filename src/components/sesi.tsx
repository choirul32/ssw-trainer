"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui";

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const tombolIkon = `inline-flex size-11 shrink-0 items-center justify-center rounded-md text-[22px] ${redup} hover:bg-light-surface-container dark:hover:bg-dark-surface-container`;

// Bar atas selama mengerjakan (latihan, harian, coba): tutup + bilah progres + n/N. Tanpa nav bawah.
export function SesiBar({ href, labelTutup, onTutup, n, total, label }: {
  href: string;
  labelTutup: string;
  onTutup?: () => void;
  n: number;
  total: number;
  label: string;
}) {
  const persen = total ? Math.round((n / total) * 100) : 0;
  return (
    <header className="sticky top-0 z-10 -mx-page-margin flex min-h-14 items-center gap-gutter-md border-b-2 border-light-outline-variant bg-light-background px-gutter-sm dark:border-dark-outline-variant dark:bg-dark-background">
      {onTutup ? (
        <button type="button" onClick={onTutup} aria-label={labelTutup} className={tombolIkon}><Icon name="close" /></button>
      ) : (
        <Link href={href} aria-label={labelTutup} className={tombolIkon}><Icon name="close" /></Link>
      )}
      <div
        className="h-2.5 flex-1 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container"
        role="progressbar" aria-label={label} aria-valuenow={n} aria-valuemin={0} aria-valuemax={total}
      >
        <div className="h-full rounded-full bg-light-primary transition-[width] duration-300 dark:bg-dark-primary" style={{ width: `${persen}%` }} />
      </div>
      <span className={`pr-gutter-sm font-label text-label-md tabular-nums ${redup}`}>{n}/{total}</span>
    </header>
  );
}

// Lembar bawah (dialog): ketuk latar atau Esc = tutup.
export function Lembar({ buka, onTutup, judul, children }: { buka: boolean; onTutup: () => void; judul: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!buka) return;
    ref.current?.querySelector<HTMLElement>("button, a, input, textarea")?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [buka, onTutup]);
  if (!buka) return null;
  // Portal ke body: induk ber-transform (animasi muncul) membuat `fixed` relatif ke induk itu.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45" onClick={(e) => e.target === e.currentTarget && onTutup()}>
      <div
        ref={ref}
        role="dialog" aria-modal="true" aria-label={judul}
        className="flex max-h-[88dvh] w-full max-w-md animate-naik flex-col gap-gutter-md overflow-y-auto rounded-t-[24px] bg-light-surface-container-lowest px-page-margin pt-gutter-sm pb-gutter-lg dark:bg-dark-surface-container-lowest"
      >
        <span aria-hidden="true" className="h-1 w-10 self-center rounded-full bg-light-outline-shade dark:bg-dark-outline" />
        <h2 className="font-headline text-headline-md">{judul}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}

// Panel umpan balik di bawah layar setelah menjawab (latihan, harian, coba).
export function UmpanBalik({ benar, children }: { benar: boolean; children: ReactNode }) {
  const warna = benar
    ? "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container"
    : "border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container";
  return (
    <div className={`sticky bottom-0 z-10 -mx-page-margin flex max-h-[70dvh] animate-naik flex-col gap-gutter-sm overflow-y-auto border-t-2 px-page-margin pt-gutter-md pb-gutter-lg ${warna}`}>
      <p className="inline-flex items-center gap-gutter-xs font-title text-title-lg">
        <Icon name={benar ? "check_circle" : "cancel"} className="text-[22px]" /> {benar ? "Benar!" : "Belum tepat"}
      </p>
      {children}
    </div>
  );
}
