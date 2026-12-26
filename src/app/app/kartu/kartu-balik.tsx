"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { muted } from "@/components/ui";
import type { Kartu } from "./actions";
import { Contoh, Istilah } from "./kartu-bagian";

const AMBANG = 90; // px geser agar kartu dinilai
const cap = "pointer-events-none absolute top-5 z-20 rounded-md px-gutter-lg py-gutter-xs font-headline text-headline-md";

// Kartu dua sisi. Dirender dengan key per istilah: kartu berikutnya mulai dari sisi depan tanpa memperlihatkan jawabannya.
// Setelah dibalik bisa digeser: kanan = hafal, kiri = belum. dinilai = arah kartu terbang selama jawaban disimpan.
export function KartuBalik({ k, terbuka, onBalik, onNilai, dinilai, fokus, tumpuk }: {
  k: Kartu; terbuka: boolean; onBalik: () => void; onNilai: (hafal: boolean) => void; dinilai: boolean | null; fokus: boolean; tumpuk: boolean;
}) {
  const [geser, setGeser] = useState<number | null>(null); // null = tidak sedang ditarik
  const asal = useRef<{ x: number; id: number } | null>(null);
  const terseret = useRef(false);
  const belakang = useRef<HTMLDivElement>(null);
  useEffect(() => { if (terbuka) belakang.current?.focus({ preventScroll: true }); }, [terbuka]);

  const turun = (e: PointerEvent) => {
    terseret.current = false;
    if (e.isPrimary && e.button === 0 && dinilai === null) asal.current = { x: e.clientX, id: e.pointerId };
  };
  const gerak = (e: PointerEvent<HTMLElement>) => {
    if (!asal.current || e.pointerId !== asal.current.id) return;
    const dx = e.clientX - asal.current.x;
    if (!terseret.current) {
      if (Math.abs(dx) < 8) return;
      terseret.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setGeser(terbuka ? dx : dx * 0.15);
  };
  const lepas = (e: PointerEvent) => {
    if (!asal.current) return;
    const dx = e.clientX - asal.current.x;
    asal.current = null;
    setGeser(null);
    const menilai = terseret.current && terbuka && Math.abs(dx) > AMBANG;
    // Klik dari tarikan ini datang tepat setelah pointerup; sesudahnya klik keyboard/pembaca layar harus berlaku lagi.
    setTimeout(() => { terseret.current = false; });
    if (e.type === "pointerup" && menilai) onNilai(dx > 0);
  };

  const dx = geser ?? 0;
  const letak = dinilai !== null ? `translateX(${dinilai ? 130 : -130}%) rotate(${dinilai ? 14 : -14}deg)` : `translateX(${dx}px) rotate(${dx / 22}deg)`;
  const kuat = (arah: 1 | -1) => (dinilai !== null ? Number(dinilai === (arah === 1)) : terbuka ? Math.min(1, Math.max(0, (dx * arah) / 80)) : 0);
  const kertas = "rounded-xl border-2 border-light-outline-variant bg-light-paper dark:border-dark-outline-variant dark:bg-dark-paper";
  const sisi = `relative col-start-1 row-start-1 flex min-h-[320px] flex-col items-center justify-center gap-gutter-sm border-b-4 p-gutter-lg [backface-visibility:hidden] ${kertas}`;
  return (
    <div className="relative mb-gutter-md">
      {tumpuk && <span aria-hidden="true" className={`absolute inset-0 translate-y-3 scale-x-[.94] ${kertas}`} />}
      <div
        onPointerDown={turun} onPointerMove={gerak} onPointerUp={lepas} onPointerCancel={lepas}
        className={`relative touch-pan-y select-none [perspective:1000px] ${geser === null ? "transition duration-300 ease-out" : ""} ${dinilai !== null ? "opacity-0" : ""}`}
        style={{ transform: letak }}
      >
        <span aria-hidden="true" style={{ opacity: kuat(1) }} className={`${cap} left-5 -rotate-6 bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary`}>Hafal</span>
        <span aria-hidden="true" style={{ opacity: kuat(-1) }} className={`${cap} right-5 rotate-6 bg-sun text-on-sun`}>Belum</span>
        <section aria-label="Kartu" className={`grid transition-transform duration-500 ease-out [transform-style:preserve-3d] motion-reduce:transition-none ${terbuka ? "[transform:rotateY(180deg)]" : ""}`}>
          <div className={sisi} inert={terbuka}>
            <button
              type="button" onClick={() => { if (!terseret.current) onBalik(); }} autoFocus={fokus} aria-label="Balik kartu"
              className="absolute inset-0 rounded-xl focus-visible:outline-3 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
            />
            {k.baru && <span className={`font-label text-label-sm ${muted}`}>Kartu baru</span>}
            <Istilah k={k} />
          </div>
          <div ref={belakang} tabIndex={-1} className={`${sisi} outline-hidden [transform:rotateY(180deg)]`} inert={!terbuka}>
            <p lang="ja" className="text-center font-jp text-title-lg">
              {k.furigana ? <ruby>{k.kanji}<rp>(</rp><rt>{k.furigana}</rt><rp>)</rp></ruby> : k.kanji}
            </p>
            <p lang="id" className="text-center font-headline text-headline-md">{k.arti}</p>
            {(k.contoh_ja || k.contoh_id) && (
              <div className={`mt-gutter-sm w-full border-t-2 border-dashed border-light-outline-variant pt-gutter-sm dark:border-dark-outline-variant ${muted}`}>
                <Contoh ja={k.contoh_ja} id={k.contoh_id} />
              </div>
            )}
          </div>
        </section>
      </div>
      <p role="status" lang="id" className="sr-only">{terbuka ? `Arti: ${k.arti}` : ""}</p>
    </div>
  );
}
