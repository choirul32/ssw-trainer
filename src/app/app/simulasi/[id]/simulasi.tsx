"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { GagalNote } from "@/components/gagal-note";
import { KoneksiLambat, PESAN_OFFLINE } from "@/components/pending";
import { SesiBar } from "@/components/sesi";
import { btnPrimary, btnSecondary, card, Chip, Icon, Spinner } from "@/components/ui";
import SoalView, { type Terjemahan } from "@/components/soal-view";
import { urutanOpsi } from "@/lib/acak";
import { jawab } from "../../latihan/actions";
import { type HasilSimulasi, mulaiSimulasi, selesaiSimulasi } from "../actions";
import HasilView from "./hasil";
import { LembarNomor, LembarSelesai } from "./lembar";
import { TombolRagu, useRagu } from "./ragu";

type Soal = { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null };
type Lanjut = { id: string; sisa: number; dijawab: Record<string, number> };

const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const mmss = (d: number) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;

export default function Simulasi({
  packageId, judul, durasiMenit, soal, terjemahan, lanjut, hasil: hasilAwal,
}: { packageId: string; judul: string; durasiMenit: number; soal: Soal[]; terjemahan: Record<string, Terjemahan>; lanjut: Lanjut | null; hasil: HasilSimulasi | null }) {
  const [attempt, setAttempt] = useState<string | null>(lanjut?.id ?? null);
  const [dijawab, setDijawab] = useState<Record<string, number>>(lanjut?.dijawab ?? {});
  const [sisa, setSisa] = useState<number>(lanjut?.sisa ?? durasiMenit * 60);
  const [i, setI] = useState(0);
  const [hasil, setHasil] = useState<HasilSimulasi | null>(hasilAwal);
  const [lembar, setLembar] = useState<"nomor" | "selesai" | null>(null);
  const [ragu, gantiRagu] = useRagu(attempt);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [ulang, setUlang] = useState<(() => void) | null>(null);
  // Jawaban yang sedang disimpan, per soal: soal lain tetap bisa dijawab selama menunggu.
  const [menyimpan, setMenyimpan] = useState<Record<string, number>>({});
  // Batas waktu dihitung dari jam perangkat + sisa dari server; sisa itu sendiri berasal dari waktu mulai di server (X.09).
  const batas = useRef<number | null>(lanjut ? Date.now() + lanjut.sisa * 1000 : null);
  const menutup = useRef(false);
  const habis = useRef(false);
  const kembali = `/app/paket/${packageId}`;
  // Harus stabil: Lembar memindahkan fokus tiap kali fungsi ini berubah, sedangkan timer merender ulang tiap detik.
  const tutupLembar = useCallback(() => setLembar(null), []);

  const tutup = useCallback(async () => {
    if (!attempt || menutup.current) return;
    menutup.current = true;
    setError(null);
    setUlang(null);
    let galat = PESAN_OFFLINE;
    try {
      const r = await selesaiSimulasi(attempt, packageId);
      if (r.hasil) {
        setHasil(r.hasil);
        // Muat ulang tetap menampilkan hasil + pembahasan (page.tsx membaca ?hasil=).
        window.history.replaceState(null, "", `?hasil=${attempt}`);
        window.scrollTo(0, 0);
        return;
      }
      galat = r.error ?? "Gagal menutup simulasi.";
    } catch {}
    menutup.current = false;
    setError(galat);
    setUlang(() => () => start(tutupRef.current));
  }, [attempt, packageId]);
  const tutupRef = useRef(tutup);
  useEffect(() => { tutupRef.current = tutup; }, [tutup]);

  useEffect(() => {
    if (!attempt || hasil) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil(((batas.current ?? 0) - Date.now()) / 1000));
      setSisa(s);
      // Waktu habis: tutup otomatis sekali; bila gagal, siswa menekan "Coba lagi".
      if (s === 0 && !habis.current) {
        habis.current = true;
        setLembar(null);
        start(tutup);
      }
    }, 500);
    return () => clearInterval(t);
  }, [attempt, hasil, tutup]);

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

  const pilihJawaban = async (q: string, n: number) => {
    if (!attempt || dijawab[q] === n || menyimpan[q] !== undefined) return;
    const nomor = `Soal ${soal.findIndex((x) => x.id === q) + 1}: `;
    setError(null);
    setUlang(null);
    setMenyimpan((m) => ({ ...m, [q]: n }));
    try {
      const r = await jawab(attempt, q, n);
      if (r.hasil) setDijawab((d) => ({ ...d, [q]: n }));
      else setError(nomor + (r.error ?? "Gagal."));
    } catch {
      setError(nomor + PESAN_OFFLINE);
      setUlang(() => () => void pilihJawaban(q, n));
    }
    setMenyimpan((m) => {
      const sisaSimpan = { ...m };
      delete sisaSimpan[q];
      return sisaSimpan;
    });
  };

  const shell = "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin pb-gutter-lg";

  if (soal.length === 0)
    return (
      <main className={shell}>
        <SesiBar href={kembali} labelTutup="Kembali ke paket" n={0} total={0} label="Soal terjawab" />
        <h1 className="font-headline text-headline-md">Simulasi · {judul}</h1>
        <p className={`text-body-md ${redup}`}>Paket ini belum punya soal.</p>
      </main>
    );

  if (hasil) return <HasilView judul={judul} soal={soal} hasil={hasil} terjemahan={terjemahan} kembali={kembali} />;

  if (!attempt)
    return (
      <main className={shell}>
        <SesiBar href={kembali} labelTutup="Kembali ke paket" n={0} total={soal.length} label="Soal terjawab" />
        <section className={`${card} flex flex-col gap-gutter-md`}>
          <h1 className="font-headline text-headline-md">Simulasi · {judul}</h1>
          <p className={`text-body-md ${redup}`}>{soal.length} soal, {durasiMenit} menit. Nilai dan pembahasan keluar di akhir.</p>
          <ul className={`flex list-disc flex-col gap-gutter-xs pl-5 text-body-md ${redup}`}>
            <li>Jawaban bisa diganti sampai kamu tekan Selesai.</li>
            <li>Belum yakin? Tandai ragu-ragu, lalu periksa lagi sebelum selesai.</li>
            <li>Terjemahan baru muncul di pembahasan, seperti ujian aslinya.</li>
            <li>Waktu tetap berjalan walau halaman ditutup.</li>
          </ul>
        </section>
        <GagalNote error={error} onUlang={ulang} />
        <KoneksiLambat aktif={pending} />
        <button onClick={mulai} disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Icon name="play_arrow" className="text-[20px]" />} Mulai simulasi
        </button>
      </main>
    );

  const s = soal[i];
  const simpan = menyimpan[s.id];
  const adaSimpan = Object.keys(menyimpan).length > 0;
  const kosong = soal.flatMap((q, n) => (dijawab[q.id] === undefined ? [n + 1] : []));
  const nomorRagu = soal.flatMap((q, n) => (ragu.includes(q.id) ? [n + 1] : []));
  const tombolGeser = "!w-14 shrink-0 !px-0 aria-disabled:opacity-60";
  // aria-disabled, bukan disabled: di soal pertama/terakhir tombolnya tidak kehilangan fokus keyboard.
  return (
    <div className={shell}>
      <header className="sticky top-0 z-10 -mx-page-margin flex min-h-14 items-center gap-gutter-sm border-b-2 border-light-outline-variant bg-light-background px-gutter-sm dark:border-dark-outline-variant dark:bg-dark-background">
        <button type="button" onClick={() => setLembar("nomor")} aria-label="Daftar nomor soal" className={`inline-flex size-11 shrink-0 items-center justify-center rounded-md text-[22px] ${redup} hover:bg-light-surface-container dark:hover:bg-dark-surface-container`}>
          <Icon name="grid" />
        </button>
        <span role="timer" aria-label="Sisa waktu">
          <Chip tone={sisa <= 300 ? "bahaya" : "warn"}><Icon name="timer" className="text-[18px]" /> <span className="text-label-md">{mmss(sisa)}</span></Chip>
        </span>
        <span className={`ml-auto pr-gutter-sm font-label text-label-md tabular-nums ${redup}`}>Terjawab {soal.length - kosong.length}/{soal.length}</span>
      </header>

      <main className="flex flex-1 flex-col gap-gutter-md">
        <h1 className="sr-only">Simulasi · {judul}</h1>
        <p role="status" className="sr-only">Soal {i + 1} dari {soal.length}</p>
        <p role="status" className="sr-only">{sisa > 0 && sisa <= 300 ? "Sisa waktu 5 menit atau kurang." : ""}</p>
        <SoalView
          nomor={i + 1}
          teks={s.teks_ja}
          gambar={s.gambar_url}
          opsi={s.opsi}
          urutan={urutanOpsi(s.opsi, `${attempt}:${s.id}`)}
          aksi={<TombolRagu aktif={ragu.includes(s.id)} onGanti={() => gantiRagu(s.id)} />}
          hasil={null}
          pilih={simpan ?? dijawab[s.id] ?? null}
          disabled={pending || sisa === 0 || simpan !== undefined}
          menunggu={simpan !== undefined}
          onPilih={(n) => void pilihJawaban(s.id, n)}
        />
        <p className={`text-center font-label text-label-sm ${redup}`}>Jawaban bisa diganti sampai kamu tekan Selesai.</p>
        {lembar !== "selesai" && <GagalNote error={error} onUlang={ulang} />}
        <KoneksiLambat aktif={pending || adaSimpan} />
      </main>

      <footer className="sticky bottom-0 z-10 -mx-page-margin -mb-gutter-lg flex gap-gutter-sm border-t-2 border-light-outline-variant bg-light-background px-page-margin pt-gutter-md pb-aman dark:border-dark-outline-variant dark:bg-dark-background">
        <button type="button" onClick={() => setI(Math.max(i - 1, 0))} aria-disabled={i === 0 || undefined} aria-label="Soal sebelumnya" className={`${btnSecondary} ${tombolGeser}`}><Icon name="arrow_back" className="text-[22px]" /></button>
        <button type="button" onClick={() => setLembar("selesai")} disabled={pending} className={btnSecondary}>{pending && <Spinner />}Selesai</button>
        <button type="button" onClick={() => setI(Math.min(i + 1, soal.length - 1))} aria-disabled={i + 1 === soal.length || undefined} aria-label="Soal berikutnya" className={`${btnPrimary} ${tombolGeser}`}><Icon name="arrow_forward" className="text-[22px]" /></button>
      </footer>

      <LembarNomor
        buka={lembar === "nomor"} onTutup={tutupLembar} total={soal.length} sekarang={i + 1} kosong={kosong} ragu={nomorRagu}
        onPilih={(n) => { setI(n - 1); setLembar(null); }}
      />
      <LembarSelesai
        buka={lembar === "selesai"} onTutup={tutupLembar} kosong={kosong} ragu={nomorRagu} sisa={mmss(sisa)} proses={pending || adaSimpan}
        onPeriksa={() => setLembar("nomor")} onSelesai={() => start(tutup)}
      >
        <GagalNote error={error} onUlang={ulang} />
      </LembarSelesai>
    </div>
  );
}
