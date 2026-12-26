"use client";

import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import { GagalNote } from "@/components/gagal-note";
import { LaporSoal } from "@/components/lapor-soal";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { Lembar, SesiBar, UmpanBalik } from "@/components/sesi";
import SoalView, { type HasilView, type Terjemahan } from "@/components/soal-view";
import { btnPrimary, btnSecondary, Icon, muted, Spinner } from "@/components/ui";
import { urutanOpsi } from "@/lib/acak";
import { TeksCampur } from "@/lib/furigana";
import { getarJawaban } from "@/lib/getar";
import { kalimatReaksi, KOMBO_AWAL, langkahKombo, type Kombo } from "@/lib/kombo";

export type Soal = { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null };

type Props = {
  soal: Soal[];
  terjemahan: Record<string, Terjemahan>;
  judul: string;
  benih: string; // urutan opsi
  mulai?: number; // indeks soal pertama
  nomor?: (i: number) => number;
  pernahSalah?: string[]; // jawaban terakhir siswa untuk soal ini salah
  komboAwal?: Kombo;
  jawab: (id: string, pilihan: number) => Promise<{ hasil?: HasilView; error?: string }>;
  onJawab?: (benar: boolean, kombo: Kombo, id: string) => void;
  onSelesai: () => Promise<string | void> | void; // teks = pesan gagal, siswa bisa mengulang
  labelAkhir?: string;
  tutup: { label: string; href?: string; onTutup?: () => void; pesan?: (terjawab: number) => string }; // pesan: tanya dulu lewat lembar
  bar?: { sebelum: number; total: number; babak: { ke: number; dari: number } };
  lapor?: boolean;
  atas?: ReactNode;
};

// Mengerjakan soal satu per satu dengan umpan balik langsung: latihan, ulangan, sesi harian, coba.
export default function SoalSesi({ soal, terjemahan, judul, benih, mulai = 0, nomor = (i) => i + 1, pernahSalah = [], komboAwal = KOMBO_AWAL, jawab, onJawab, onSelesai, labelAkhir = "Selesai", tutup, bar, lapor = false, atas }: Props) {
  const [i, setI] = useState(mulai);
  const [hasil, setHasil] = useState<HasilView | null>(null);
  const [pilih, setPilih] = useState<number | null>(null);
  const [kombo, setKombo] = useState(komboAwal);
  const [ucapan, setUcapan] = useState("");
  const [tampilTerj, setTampilTerj] = useState(false);
  const [berhenti, setBerhenti] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ulang, setUlang] = useState<(() => void) | null>(null);
  const [pending, start] = useTransition();

  const s = soal[i];
  const dulu = pernahSalah.includes(s.id);
  const terjawab = i + (hasil ? 1 : 0);
  const akhir = i + 1 >= soal.length;

  const pilihJawaban = (n: number) =>
    start(async () => {
      if (hasil) return;
      setError(null);
      setUlang(null);
      setPilih(n);
      try {
        const r = await jawab(s.id, n);
        if (r.hasil) {
          const baru = langkahKombo(kombo, r.hasil.benar);
          setHasil(r.hasil);
          setKombo(baru);
          setUcapan(kalimatReaksi(kombo, baru, i, dulu));
          getarJawaban(r.hasil.benar, baru.benar);
          onJawab?.(r.hasil.benar, baru, s.id);
        } else {
          setPilih(null);
          setError(r.error ?? "Gagal.");
        }
      } catch {
        setPilih(null);
        setError(PESAN_OFFLINE);
        setUlang(() => () => pilihJawaban(n));
      }
    });

  const lanjut = () =>
    start(async () => {
      if (!akhir) {
        setI(i + 1);
        setHasil(null);
        setPilih(null);
        setTampilTerj(false);
        return;
      }
      setError(null);
      setUlang(null);
      try {
        const gagal = await onSelesai();
        if (gagal) setError(gagal);
      } catch {
        setError(PESAN_OFFLINE);
        setUlang(() => lanjut);
      }
    });

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin pb-gutter-lg">
      <SesiBar
        href={tutup.href ?? ""} labelTutup={tutup.label} onTutup={tutup.pesan ? () => setBerhenti(true) : tutup.onTutup}
        n={(bar?.sebelum ?? 0) + terjawab} total={bar?.total ?? soal.length} babak={bar?.babak} kombo={kombo.benar} label={`Kemajuan ${judul}`}
      />
      <main className="flex flex-1 flex-col gap-gutter-md">
        <h1 className="sr-only">{judul}</h1>
        {atas}
        <SoalView
          nomor={nomor(i)}
          teks={s.teks_ja}
          gambar={s.gambar_url}
          opsi={s.opsi}
          urutan={urutanOpsi(s.opsi, `${benih}:${s.id}`)}
          pernahSalah={dulu}
          terjemahan={terjemahan[s.id]}
          tampilTerjemahan={tampilTerj}
          onToggleTerjemahan={() => setTampilTerj((v) => !v)}
          hasil={hasil}
          pilih={pilih}
          disabled={pending}
          menunggu={pending && !hasil}
          onPilih={pilihJawaban}
        />
        {!hasil && <GagalNote error={error} onUlang={ulang} />}
        <KoneksiLambat aktif={pending} />
      </main>

      {hasil && (
        <UmpanBalik
          key={s.id}
          benar={hasil.benar}
          judul={ucapan}
          detail={(hasil.penjelasan || lapor) && (
            <>
              {hasil.penjelasan && <p className="text-body-md"><TeksCampur text={hasil.penjelasan} /></p>}
              {lapor && <LaporSoal questionId={s.id} />}
            </>
          )}
        >
          <GagalNote error={error} onUlang={ulang} />
          <button type="button" onClick={lanjut} disabled={pending} className={btnPrimary}>
            {pending && <Spinner />}
            <span>{akhir ? labelAkhir : "Lanjut"}</span>
            <Icon name="arrow_forward" className="text-[20px]" />
          </button>
        </UmpanBalik>
      )}

      {tutup.pesan && (
        <Lembar buka={berhenti} onTutup={() => setBerhenti(false)} judul="Berhenti dulu?">
          <p className={`text-body-md ${muted}`}>{tutup.pesan(terjawab)}</p>
          <button type="button" onClick={() => setBerhenti(false)} className={btnPrimary}>Terus mengerjakan</button>
          <Link href={tutup.href ?? "/app"} className={btnSecondary}>Berhenti</Link>
        </Lembar>
      )}
    </div>
  );
}
