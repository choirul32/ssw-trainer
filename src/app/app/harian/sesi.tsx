"use client";

import { useState } from "react";
import { SesiBar } from "@/components/sesi";
import SoalSesi from "@/components/soal-sesi";
import { KOMBO_AWAL, type Kombo } from "@/lib/kombo";
import KartuSesi from "../kartu/kartu-sesi";
import { jawab } from "../latihan/actions";
import { akhiriBabak } from "./actions";
import Akhir from "./akhir";
import Jeda from "./jeda";
import type { AkhirBabak, Babak } from "./muat";

export type HasilBabak = { hafal: number; benar: number };

// Satu sesi: babak (kartu lalu soal) -> jeda -> babak berikutnya -> akhir. Babak berikutnya dimuat tanpa pindah halaman,
// jadi kombo berlanjut. Isi awal disimpan di state: render ulang dari server tidak mengganti babak yang sedang dikerjakan.
export default function SesiHarian({ awal }: { awal: Babak }) {
  const [b, setB] = useState(awal);
  const [tahap, setTahap] = useState<"kartu" | "soal">(awal.kartu.length ? "kartu" : "soal");
  const [kartuSelesai, setKartuSelesai] = useState(0);
  const [hasil, setHasil] = useState<HasilBabak>({ hafal: 0, benar: 0 });
  const [kombo, setKombo] = useState<Kombo>(KOMBO_AWAL);
  const [tutup, setTutup] = useState<AkhirBabak | null>(null);

  const mulai = (baru: Babak) => {
    setB(baru);
    setTahap(baru.kartu.length ? "kartu" : "soal");
    setKartuSelesai(0);
    setHasil({ hafal: 0, benar: 0 });
    setTutup(null);
    window.scrollTo(0, 0);
  };
  const akhiri = async () => {
    const r = await akhiriBabak(b.tutupAttempt ? b.attemptId : null);
    if (!r) return "Hasil babak belum bisa dimuat. Jawabanmu sudah tersimpan.";
    setTutup(r);
    window.scrollTo(0, 0);
  };

  if (tutup && b.posisi && tutup.berikut)
    return <Jeda babak={b} posisi={b.posisi} berikut={tutup.berikut} streak={tutup.streak} hasil={hasil} onLanjut={mulai} />;
  if (tutup) return <Akhir babak={b} tutup={tutup} hasil={hasil} />;

  const dulu = b.posisi?.selesai ?? 0; // sudah dikerjakan sebelum sesi ini dibuka
  const total = dulu + b.kartu.length + b.soal.length;
  const ruas = b.posisi ? { ke: b.posisi.ke, dari: b.posisi.dari } : { ke: 1, dari: 1 };

  if (tahap === "kartu")
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg overflow-x-clip px-page-margin pb-gutter-lg">
        <SesiBar href="/app" labelTutup="Berhenti dulu" n={dulu + kartuSelesai} total={total} babak={ruas} kombo={kombo.benar} label="Kemajuan sesi harian" />
        <main className="flex flex-1 flex-col gap-gutter-md">
          <h1 className="sr-only">Sesi harian, kartu istilah</h1>
          <KartuSesi
            kartu={b.kartu}
            onMaju={(hafal) => {
              setKartuSelesai((n) => n + 1);
              if (hafal) setHasil((h) => ({ ...h, hafal: h.hafal + 1 }));
            }}
            onSelesai={async () => {
              if (b.soal.length) return setTahap("soal");
              if (await akhiri()) throw new Error("gagal memuat hasil");
            }}
          />
        </main>
      </div>
    );

  return (
    <SoalSesi
      soal={b.soal}
      terjemahan={b.terjemahan}
      judul="Sesi harian"
      benih={b.attemptId!}
      nomor={(i) => b.nomorAwal + i}
      pernahSalah={b.pernahSalah}
      komboAwal={kombo}
      jawab={(id, n) => jawab(b.attemptId!, id, n)}
      onJawab={(benar, k) => {
        setKombo(k);
        if (benar) setHasil((h) => ({ ...h, benar: h.benar + 1 }));
      }}
      onSelesai={akhiri}
      labelAkhir={b.posisi && b.posisi.ke < b.posisi.dari ? "Selesaikan babak" : "Selesai"}
      tutup={{ label: "Berhenti dulu", href: "/app", pesan: () => "Kartu dan jawaban yang sudah dikerjakan tersimpan. Nanti lanjut dari sini." }}
      bar={{ sebelum: dulu + b.kartu.length, total, babak: ruas }}
      lapor
    />
  );
}
