"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ambilSisa } from "@/app/app/harian/actions";
import { btnPrimary, btnSecondary, card, Icon, muted, Spinner } from "@/components/ui";
import type { SisaHarian } from "@/lib/harian";

// Akhir satu bagian sesi harian (kartu atau soal): tunjukkan sisa target, lalu buka bagian berikutnya.
export default function AkhirHarian() {
  const router = useRouter();
  const [sisa, setSisa] = useState<SisaHarian | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [pending, start] = useTransition();

  useEffect(() => {
    let aktif = true;
    ambilSisa().catch(() => null).then((s) => {
      if (!aktif) return;
      setSisa(s);
      setMemuat(false);
    });
    return () => { aktif = false; };
  }, []);

  const kartu = sisa && !sisa.kartuHabis ? sisa.kartu : 0;
  const lanjut = !sisa ? "Lanjutkan sesi harian" : kartu > 0 ? `Lanjut ${kartu} kartu` : sisa.soal > 0 ? `Lanjut ${sisa.soal} soal` : null;
  const pesan = !sisa
    ? "Sisa target belum bisa dimuat. Jawabanmu sudah tersimpan."
    : lanjut
      ? [kartu > 0 && `${kartu} kartu`, sisa.soal > 0 && `${sisa.soal} soal`].filter(Boolean).join(" dan ") + " lagi untuk target hari ini."
      : sisa.kartuHabis ? "Semua kartu dan soal untuk hari ini sudah dikerjakan. Kartu berikutnya muncul besok." : "Target hari ini tercapai. Sampai besok!";
  return (
    <>
      {/* Satu wadah status untuk dua isi: pembaca layar membacakan pesannya begitu selesai dihitung. */}
      <div role="status" className={`text-center text-body-md ${muted}`}>
        {memuat ? <p className="flex items-center justify-center gap-gutter-sm"><Spinner /> Menghitung target hari ini</p> : <p className={card}>{pesan}</p>}
      </div>
      {/* refresh, bukan Link: alamatnya sama (/app/harian), server memilih bagian berikutnya. */}
      {!memuat && lanjut && (
        <button type="button" onClick={() => start(() => router.refresh())} disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Icon name="play_arrow" className="text-[20px]" />} {lanjut}
        </button>
      )}
      {!memuat && <Link href="/app" className={lanjut ? btnSecondary : btnPrimary}>Kembali ke beranda</Link>}
    </>
  );
}
