"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";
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

type PropsLembar = { onTutup: () => void; judul: string; children: ReactNode };

// Lembar bawah: ketuk latar atau Esc = tutup.
export function Lembar({ buka, ...p }: PropsLembar & { buka: boolean }) {
  return buka ? <IsiLembar {...p} /> : null;
}

// <dialog> modal bawaan browser: fokus terkurung di lembar dan halaman di belakangnya nonaktif.
function IsiLembar({ onTutup, judul, children }: PropsLembar) {
  const ref = useRef<HTMLDialogElement>(null);
  const judulRef = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const d = ref.current!;
    const asal = document.activeElement as HTMLElement | null;
    d.showModal();
    // Fokus ke judul, bukan isian pertama: keyboard HP tidak langsung menutupi lembar.
    judulRef.current?.focus();
    return () => {
      d.close();
      asal?.focus({ preventScroll: true });
    };
  }, []);
  // Portal ke body: induk ber-transform (animasi muncul) membuat `fixed` relatif ke induk itu.
  return createPortal(
    <dialog
      ref={ref}
      aria-label={judul}
      onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); onTutup(); } }}
      onClose={(e) => { if (e.target === e.currentTarget && !e.currentTarget.open) onTutup(); }}
      onClick={(e) => e.target === e.currentTarget && onTutup()}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none items-end justify-center bg-black/45 text-light-on-surface backdrop:bg-transparent dark:text-dark-on-surface"
    >
      <div className="flex max-h-[88dvh] w-full max-w-md animate-naik flex-col gap-gutter-md overflow-y-auto overscroll-contain rounded-t-[24px] bg-light-surface-container-lowest px-page-margin pt-gutter-sm pb-aman dark:bg-dark-surface-container-lowest">
        <span aria-hidden="true" className="h-1 w-10 self-center rounded-full bg-light-outline-shade dark:bg-dark-outline" />
        <h2 ref={judulRef} tabIndex={-1} className="font-headline text-headline-md outline-hidden">{judul}</h2>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

// Panel umpan balik di bawah layar setelah menjawab (latihan, harian, coba, kartu).
export function UmpanBalik({ benar, children }: { benar: boolean; children: ReactNode }) {
  // Fokus pindah ke hasil: pembaca layar membacakannya, Tab berikutnya sampai ke tombol Lanjut.
  const ref = useRef<HTMLParagraphElement>(null);
  const panel = useRef<HTMLElement>(null);
  // Panel menutupi bagian bawah layar: gulir seperlunya sampai opsi kunci terlihat di antara bar atas dan panel.
  // Soal berikutnya mulai lagi dari atas.
  useLayoutEffect(() => {
    ref.current?.focus({ preventScroll: true }); // sebelum gulir: focus() sesudahnya membatalkan gulir halus di Chrome
    const kunci = document.querySelector("[data-kunci]")?.getBoundingClientRect();
    if (kunci) {
      const atas = 56 + 12; // tinggi bar atas + jarak
      const bawah = window.innerHeight - panel.current!.offsetHeight - 12;
      const geser = kunci.top < atas ? kunci.top - atas : Math.min(Math.max(kunci.bottom - bawah, 0), kunci.top - atas);
      const tenang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (geser) window.scrollBy({ top: geser, behavior: tenang ? "auto" : "smooth" });
    }
    return () => window.scrollTo(0, 0);
  }, []);
  const warna = benar
    ? "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container"
    : "border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container";
  return (
    <section ref={panel} aria-label="Hasil jawaban" className={`sticky bottom-0 z-10 -mx-page-margin flex max-h-[70dvh] animate-naik flex-col gap-gutter-sm overflow-y-auto overscroll-contain border-t-2 px-page-margin pt-gutter-md pb-aman ${warna}`}>
      <p ref={ref} tabIndex={-1} className="inline-flex items-center gap-gutter-xs font-title text-title-lg outline-hidden">
        <Icon name={benar ? "check_circle" : "cancel"} className="text-[22px]" /> {benar ? "Benar!" : "Belum tepat"}
      </p>
      {children}
    </section>
  );
}
