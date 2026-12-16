"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { btnPrimary, btnSecondary, card, Icon, Konfeti, Spinner } from "@/components/ui";
import SoalView, { type Terjemahan } from "../../latihan/[id]/soal-view";
import { jawab } from "../../latihan/actions";
import { type Bahas, mulaiSimulasi, selesaiSimulasi } from "../actions";
import Pembahasan from "./pembahasan";

type Soal = { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null };
type Lanjut = { id: string; sisa: number; dijawab: Record<string, number> };

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const mmss = (d: number) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;

export default function Simulasi({
  packageId, judul, durasiMenit, soal, terjemahan, lanjut,
}: { packageId: string; judul: string; durasiMenit: number; soal: Soal[]; terjemahan: Record<string, Terjemahan>; lanjut: Lanjut | null }) {
  const [attempt, setAttempt] = useState<string | null>(lanjut?.id ?? null);
  const [dijawab, setDijawab] = useState<Record<string, number>>(lanjut?.dijawab ?? {});
  const [sisa, setSisa] = useState<number>(lanjut?.sisa ?? durasiMenit * 60);
  const [i, setI] = useState(0);
  const [skor, setSkor] = useState<number | null>(null);
  const [bahas, setBahas] = useState<Bahas[]>([]);
  const [tampilTerj, setTampilTerj] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [ulang, setUlang] = useState<(() => void) | null>(null);
  const [menunggu, setMenunggu] = useState<number | null>(null);
  // Batas waktu dihitung dari jam perangkat + sisa dari server; sisa itu sendiri berasal dari waktu mulai di server (X.09).
  const batas = useRef<number | null>(lanjut ? Date.now() + lanjut.sisa * 1000 : null);
  const menutup = useRef(false);

  const tutup = useCallback(async () => {
    if (!attempt || menutup.current) return;
    menutup.current = true;
    const r = await selesaiSimulasi(attempt);
    if (r.skor !== undefined) {
      setBahas(r.bahas ?? []);
      setSkor(r.skor);
    } else {
      menutup.current = false;
      setError(r.error ?? "Gagal menutup simulasi.");
    }
  }, [attempt]);

  useEffect(() => {
    if (!attempt || skor !== null) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil(((batas.current ?? 0) - Date.now()) / 1000));
      setSisa(s);
      if (s === 0) void tutup();
    }, 500);
    return () => clearInterval(t);
  }, [attempt, skor, tutup]);

  const mulai = () =>
    start(async () => {
      setError(null);
      setUlang(null);
      try {
        const r = await mulaiSimulasi(packageId);
        if (!r.status) return setError(r.error ?? "Gagal.");
        batas.current = Date.now() + r.status.sisa * 1000;
        setSisa(r.status.sisa);
        setDijawab(r.status.dijawab);
        setAttempt(r.status.id);
      } catch {
        setError(PESAN_OFFLINE);
        setUlang(() => mulai);
      }
    });

  const pilihJawaban = (n: number) =>
    start(async () => {
      if (!attempt || dijawab[soal[i].id] !== undefined) return;
      setError(null);
      setUlang(null);
      setMenunggu(n);
      try {
        const r = await jawab(attempt, soal[i].id, n);
        if (r.hasil) setDijawab((d) => ({ ...d, [soal[i].id]: n }));
        else setError(r.error ?? "Gagal.");
      } catch {
        setError(PESAN_OFFLINE);
        setUlang(() => () => pilihJawaban(n));
      }
      setMenunggu(null);
    });

  const ganti = (j: number) => {
    setI(j);
    setTampilTerj(false);
  };

  const shell = "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg";

  if (soal.length === 0)
    return (
      <div className={shell}>
        <p className={`text-body-md ${redup}`}>Paket ini belum punya soal.</p>
        <Link href="/app/paket" className={btnSecondary}>Kembali ke paket</Link>
      </div>
    );

  if (skor !== null)
    return (
      <div className={shell}>
        <section className={`${card} relative flex flex-col items-center gap-gutter-md text-center`}>
          <Konfeti />
          <Icon name="emoji_events" className="animate-tumbuh text-[40px] text-warning-amber" />
          <p className="font-label text-label-md">Simulasi selesai</p>
          <p className="font-headline text-headline-lg tabular-nums">{skor} / {soal.length}</p>
          <p className={`text-body-md ${redup}`}>{judul}</p>
          <p className={`text-body-md ${redup}`}>Tidak dijawab: {soal.length - Object.keys(dijawab).length}</p>
        </section>
        <Pembahasan soal={soal} bahas={bahas} terjemahan={terjemahan} />
        <Link href="/app/paket" className={btnPrimary}>Kembali ke paket</Link>
      </div>
    );

  if (!attempt)
    return (
      <div className={shell}>
        <section className={`${card} flex flex-col gap-gutter-md`}>
          <h1 className="font-headline text-headline-md">Simulasi · {judul}</h1>
          <p className={`text-body-md ${redup}`}>
            {soal.length} soal, {durasiMenit} menit. Waktu berjalan di server: menutup halaman tidak menghentikan waktu. Jawaban tidak bisa diubah, kunci baru muncul setelah selesai.
          </p>
        </section>
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
        <button onClick={mulai} disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Icon name="play_arrow" className="text-[20px]" />} Mulai simulasi
        </button>
        <Link href="/app/paket" className={btnSecondary}>Kembali</Link>
      </div>
    );

  const s = soal[i];
  const pilih = dijawab[s.id] ?? null;
  const terjawab = Object.keys(dijawab).length;
  const mepet = sisa <= 300;
  return (
    <div className={`${shell} justify-between`}>
      <header className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-title text-title-md tabular-nums">Soal {i + 1}/{soal.length}</span>
          <span
            role="timer"
            aria-label="Sisa waktu"
            className={`inline-flex items-center gap-gutter-xs font-title text-title-md tabular-nums ${mepet ? "text-light-error dark:text-dark-error" : ""}`}
          >
            <Icon name="timer" className="text-[20px]" /> {mmss(sisa)}
          </span>
        </div>
        <p className={`font-label text-label-sm ${redup}`}>Terjawab {terjawab} dari {soal.length}</p>
      </header>

      <main className="flex flex-1 flex-col gap-gutter-md">
        <SoalView
          teks={s.teks_ja}
          gambar={s.gambar_url}
          opsi={s.opsi}
          terjemahan={terjemahan[s.id]}
          tampilTerjemahan={tampilTerj}
          onToggleTerjemahan={() => setTampilTerj((v) => !v)}
          hasil={null}
          pilih={pilih ?? menunggu}
          disabled={pending || pilih !== null}
          menunggu={pending && pilih === null}
          onPilih={pilihJawaban}
        />
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
      </main>

      <footer className="flex gap-gutter-sm pt-gutter-sm">
        <button onClick={() => ganti(i - 1)} disabled={i === 0} className={btnSecondary}>Sebelumnya</button>
        {i + 1 < soal.length ? (
          <button onClick={() => ganti(i + 1)} className={btnPrimary}>Berikutnya</button>
        ) : (
          <button onClick={() => start(tutup)} disabled={pending} className={btnPrimary}>{pending && <Spinner />}Selesai</button>
        )}
      </footer>
    </div>
  );
}
