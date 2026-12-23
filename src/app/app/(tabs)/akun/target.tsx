"use client";

import { useCallback, useState } from "react";
import { Lembar } from "@/components/sesi";
import { SubmitButton } from "@/components/submit-button";
import { btnPrimary, ErrorNote, inputCls, muted } from "@/components/ui";
import { simpanTarget } from "./actions";
import { BarisLembar } from "./baris";

export default function Target({ kartu, soal }: { kartu: number; soal: number }) {
  const [buka, setBuka] = useState(false);
  const [isi, setIsi] = useState({ kartu: String(kartu), soal: String(soal) });
  const [gagal, setGagal] = useState(false);
  const tutup = useCallback(() => setBuka(false), []);

  async function kirim(form: FormData) {
    setGagal(false);
    try {
      if ((await simpanTarget(form)).ok) setBuka(false);
      else setGagal(true);
    } catch { setGagal(true); }
  }

  return (
    <>
      <BarisLembar judul="Target harian" nilai={`${kartu} kartu · ${soal} soal`}
        onBuka={() => { setIsi({ kartu: String(kartu), soal: String(soal) }); setGagal(false); setBuka(true); }} />
      <Lembar buka={buka} onTutup={tutup} judul="Target harian">
        <form action={kirim} className="flex flex-col gap-gutter-md">
          <p className={`text-body-md ${muted}`}>Jumlah kartu dan soal per hari, 0 sampai 200.</p>
          <div className="grid grid-cols-2 gap-gutter-md">
            {(["kartu", "soal"] as const).map((k) => (
              <label key={k} className="flex flex-col gap-gutter-xs font-label text-label-sm capitalize">{k}
                <input name={k} type="number" inputMode="numeric" required min={0} max={200} value={isi[k]}
                  onChange={(e) => setIsi((s) => ({ ...s, [k]: e.target.value }))} className={inputCls} />
              </label>
            ))}
          </div>
          {gagal && <ErrorNote>Gagal menyimpan, coba lagi.</ErrorNote>}
          <SubmitButton className={btnPrimary} pendingLabel="Menyimpan…">Simpan target</SubmitButton>
        </form>
      </Lembar>
    </>
  );
}
