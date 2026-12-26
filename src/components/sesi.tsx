"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui";
import { KOMBO_TAMPIL } from "@/lib/kombo";

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const tombolIkon = `inline-flex size-11 shrink-0 items-center justify-center rounded-md text-[22px] ${redup} hover:bg-light-surface-container dark:hover:bg-dark-surface-container`;

// Matahari kombo: sinarnya bertambah tiap jawaban benar beruntun, angkanya tampil mulai 3.
function Matahari({ kombo }: { kombo: number }) {
  const panas = kombo >= KOMBO_TAMPIL;
  return (
    <span className="flex min-w-11 shrink-0 items-center justify-end gap-1 pr-gutter-xs font-title text-title-md tabular-nums">
      <svg key={panas ? kombo : 0} viewBox="-13 -13 26 26" width="26" height="26" aria-hidden="true" className={`overflow-visible text-sun ${panas ? "animate-pantul" : "opacity-40"}`}>
        <circle r="6" fill="currentColor" />
        {Array.from({ length: Math.min(8, Math.max(0, kombo - 1)) }, (_, x) => (
          <path key={x} d="M0-8.5v-3.5" transform={`rotate(${x * 45})`} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        ))}
      </svg>
      {panas && <>{kombo}<span className="sr-only"> benar beruntun</span></>}
    </span>
  );
}

// Bar atas selama mengerjakan (latihan, harian, coba): tutup + bilah progres + n/N + kombo. Tanpa nav bawah.
// babak (sesi harian): satu ruas per babak, n/total = isi babak yang sedang berjalan.
export function SesiBar({ href, labelTutup, onTutup, n, total, label, kombo, babak }: {
  href: string;
  labelTutup: string;
  onTutup?: () => void;
  n: number;
  total: number;
  label: string;
  kombo?: number;
  babak?: { ke: number; dari: number };
}) {
  const isi = total ? n / total : 0;
  const ruas = babak && babak.dari <= 12 ? babak : { ke: 1, dari: 1 }; // target sangat besar: cukup babak ini
  const warna = (kombo ?? 0) >= KOMBO_TAMPIL ? "bg-sun" : "bg-light-primary dark:bg-dark-primary";
  return (
    <header className="sticky top-0 z-10 -mx-page-margin flex min-h-14 items-center gap-gutter-md border-b-2 border-light-outline-variant bg-light-background px-gutter-sm dark:border-dark-outline-variant dark:bg-dark-background">
      {onTutup ? (
        <button type="button" onClick={onTutup} aria-label={labelTutup} className={tombolIkon}><Icon name="close" /></button>
      ) : (
        <Link href={href} aria-label={labelTutup} className={tombolIkon}><Icon name="close" /></Link>
      )}
      <div
        className="flex flex-1 gap-1" role="progressbar" aria-valuenow={n} aria-valuemin={0} aria-valuemax={total}
        aria-label={babak ? `${label}, babak ${babak.ke} dari ${babak.dari}` : label}
      >
        {Array.from({ length: ruas.dari }, (_, x) => (
          <span key={x} className="h-2.5 flex-1 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container">
            <span className={`block h-full origin-left rounded-full transition duration-300 ${warna}`} style={{ transform: `scaleX(${x + 1 < ruas.ke ? 1 : x + 1 > ruas.ke ? 0 : isi})` }} />
          </span>
        ))}
      </div>
      {!babak && <span className={`font-label text-label-md tabular-nums ${redup} ${kombo === undefined ? "pr-gutter-sm" : ""}`}>{n}/{total}</span>}
      {kombo !== undefined && <Matahari kombo={kombo} />}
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
// detail (penjelasan, lapor): langsung terbuka bila salah, dilipat di balik "Kenapa?" bila benar.
export function UmpanBalik({ benar, judul = benar ? "Benar!" : "Belum tepat", detail, children }: { benar: boolean; judul?: string; detail?: ReactNode; children: ReactNode }) {
  const [buka, setBuka] = useState(!benar);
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
      <div className="flex items-center justify-between gap-gutter-sm">
        <p ref={ref} tabIndex={-1} className="flex items-center gap-gutter-xs font-title text-title-lg outline-hidden">
          <Icon name={benar ? "check_circle" : "cancel"} className="text-[22px]" /> {judul}
        </p>
        {benar && detail && (
          <button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} className="-mr-gutter-sm min-h-11 shrink-0 rounded-md px-gutter-sm font-label text-label-lg underline underline-offset-4">
            {buka ? "Tutup" : "Kenapa?"}
          </button>
        )}
      </div>
      {buka && detail}
      {children}
    </section>
  );
}
