"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { btnSecondary, Icon, inputCls, Spinner } from "@/components/ui";
import { GagalNote } from "@/components/gagal-note";
import { PESAN_OFFLINE } from "@/components/pending";
import { fokusMasuk } from "@/lib/fokus";
import { laporSoal } from "@/app/app/actions";

const ALASAN = [
  ["kunci", "Kunci jawaban salah"],
  ["ketik", "Salah ketik / furigana"],
  ["terjemahan", "Terjemahan keliru"],
  ["gambar", "Gambar bermasalah"],
  ["lain", "Lainnya"],
] as const;

// A25.03: tombol kecil "Laporkan soal" -> form singkat. Pakai key={questionId} agar state reset per soal.
export function LaporSoal({ questionId }: { questionId: string }) {
  const [buka, setBuka] = useState(false);
  const [alasan, setAlasan] = useState<string | null>(null);
  const [catatan, setCatatan] = useState("");
  const [terkirim, setTerkirim] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  // Tombol pembuka hilang saat form muncul: fokus pindah ke judul form, dan kembali ke tombol saat Batal.
  const judul = useRef<HTMLLegendElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const pernahBuka = useRef(false);
  useEffect(() => {
    if (buka) judul.current?.focus();
    else if (pernahBuka.current) tombol.current?.focus();
    pernahBuka.current = buka;
  }, [buka]);

  if (terkirim)
    return (
      <p ref={fokusMasuk} tabIndex={-1} role="status" className="inline-flex items-center gap-gutter-xs text-body-md outline-hidden">
        <Icon name="check_circle" className="text-[18px] text-light-primary dark:text-dark-primary" /> Terima kasih, laporan terkirim ke admin.
      </p>
    );

  if (!buka)
    return (
      <button ref={tombol} type="button" onClick={() => setBuka(true)} className={`inline-flex min-h-touch-min items-center gap-gutter-xs self-start rounded-md px-gutter-sm font-label text-label-md`}>
        <Icon name="flag" className="text-[18px]" /> Laporkan soal
      </button>
    );

  const kirim = () =>
    start(async () => {
      setError(null);
      try {
        const r = await laporSoal(questionId, alasan!, catatan);
        if (r.ok) setTerkirim(true);
        else setError(r.error ?? "Gagal.");
      } catch {
        setError(PESAN_OFFLINE);
      }
    });

  return (
    <fieldset className="flex flex-col gap-gutter-sm rounded-md border-2 border-light-outline-variant p-gutter-md dark:border-dark-outline-variant">
      <legend ref={judul} tabIndex={-1} className="px-gutter-xs font-label text-label-md outline-hidden">Apa yang salah?</legend>
      <div className="flex flex-wrap gap-gutter-xs">
        {ALASAN.map(([v, label]) => (
          <button
            key={v}
            type="button"
            aria-pressed={alasan === v}
            onClick={() => setAlasan(v)}
            className={`min-h-touch-min rounded-full border-2 px-gutter-md font-label text-label-sm ${
              alasan === v
                ? "border-light-primary bg-light-primary-container text-light-on-primary-container dark:border-dark-primary dark:bg-dark-primary-container dark:text-dark-on-primary-container"
                : "border-light-outline-variant dark:border-dark-outline-variant"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <label htmlFor={`catatan-${questionId}`} className="font-label text-label-sm">Catatan (opsional)</label>
      <textarea id={`catatan-${questionId}`} value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={500} rows={2} className={inputCls} />
      <GagalNote error={error} />
      <div className="flex gap-gutter-sm">
        <button type="button" onClick={() => setBuka(false)} className={btnSecondary}>Batal</button>
        <button type="button" onClick={kirim} disabled={!alasan || pending} className={btnSecondary}>
          {pending ? <Spinner /> : <Icon name="flag" className="text-[18px]" />} Kirim
        </button>
      </div>
    </fieldset>
  );
}
