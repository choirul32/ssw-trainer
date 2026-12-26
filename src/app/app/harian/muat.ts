import type { Soal } from "@/components/soal-sesi";
import type { Terjemahan } from "@/components/soal-view";
import { posisiBabak, type Posisi } from "@/lib/babak";
import { capaianHari, denganKartuHabis, deret7Hari, ringkasanHari, soalPernahSalah, statistik7Hari, wib, type Capaian, type Hari } from "@/lib/harian";
import type { createClient } from "@/lib/supabase/server";
import { suasanaWib, type Suasana } from "@/lib/ternak";
import { ambilKartu, type Kartu } from "../kartu/actions";

type Db = Awaited<ReturnType<typeof createClient>>;
export type Babak = {
  posisi: Posisi | null; // null = target sudah tercapai, sesi tambahan
  kartu: Kartu[];
  soal: Soal[];
  attemptId: string | null;
  tutupAttempt: boolean; // soal di sini adalah sisa terakhir attempt
  nomorAwal: number;
  terjemahan: Record<string, Terjemahan>;
  pernahSalah: string[];
  streak: number;
  suasana: Suasana;
};
export type Muatan = { babak: Babak } | { pesan: string };
export type AkhirBabak = { tercapai: boolean; streak: number; hari: Hari[]; capaian: Capaian[]; berikut: Posisi | null };

const SOAL_TAMBAHAN = 10;
const HABIS = "Semua kartu dan soal untuk hari ini sudah dikerjakan. Kartu berikutnya muncul besok.";

async function keadaan(db: Db) {
  const [h, stats] = await Promise.all([ringkasanHari(db), statistik7Hari(db)]);
  return { h, stats, habis: !!stats.find((r) => r.tanggal === wib())?.kartu_habis };
}

// Isi babak berikutnya menurut jumlah kartu/soal yang sudah dikerjakan hari ini.
export async function muatBabak(db: Db): Promise<Muatan> {
  const { h, habis } = await keadaan(db);
  if (!h) return { pesan: "Sesi harian belum bisa dimuat. Coba lagi sebentar." };
  let p = posisiBabak(denganKartuHabis(h, habis));
  let kartu: Kartu[] = [];
  if (p.kartu > 0) {
    const r = await ambilKartu(p.kartu, null, true);
    if (!r.kartu) return { pesan: "Kartu belum bisa dimuat. Pastikan akunmu aktif, lalu coba lagi." };
    kartu = r.kartu;
    if (!kartu.length) p = posisiBabak(denganKartuHabis(h, true)); // tidak ada kartu yang bisa dibuka hari ini
  }
  const tamat = p.ke > p.dari;
  if (tamat && !h.hari_ini_tercapai) return { pesan: HABIS };

  const babak: Babak = {
    posisi: tamat ? null : p, kartu, soal: [], attemptId: null, tutupAttempt: false, nomorAwal: 1,
    terjemahan: {}, pernahSalah: [], streak: h.streak, suasana: suasanaWib().suasana,
  };
  const butuh = tamat ? SOAL_TAMBAHAN : p.soal;
  if (butuh === 0) return { babak };

  const s = await soalSesi(db, tamat ? SOAL_TAMBAHAN : Math.min(h.target_soal - h.soal, 50));
  if (!s) return { pesan: "Sesi harian belum bisa dimulai. Pastikan akunmu aktif dan sudah ada soal terbit." };
  const ids = s.sisa.slice(0, butuh);
  const [{ data: soal }, { data: terj }, pernahSalah] = await Promise.all([
    db.from("questions").select("id, teks_ja, opsi, gambar_url").in("id", ids),
    db.from("translations").select("question_id, teks, opsi").eq("lang", "id").in("question_id", ids),
    soalPernahSalah(db, ids),
  ]);
  babak.soal = ids.flatMap((id) => (soal ?? []).find((q) => q.id === id) ?? []) as Soal[];
  if (!babak.soal.length) return { pesan: "Soal belum bisa dimuat. Coba lagi sebentar." };
  return {
    babak: {
      ...babak, attemptId: s.id, tutupAttempt: s.sisa.length <= butuh, nomorAwal: s.dijawab + 1, pernahSalah,
      terjemahan: Object.fromEntries((terj ?? []).map((t) => [t.question_id, { teks: t.teks, opsi: t.opsi as string[] | null }])),
    },
  };
}

// Attempt harian hari ini (dilanjutkan server bila masih terbuka) dan soal yang belum dijawab.
async function soalSesi(db: Db, jumlah: number, boleh = true): Promise<{ id: string; sisa: string[]; dijawab: number } | null> {
  const { data: id, error } = await db.rpc("start_daily", { p_jumlah: Math.max(1, jumlah) });
  if (error || !id) return null;
  const [{ data: ids }, { data: jwb }] = await Promise.all([
    db.rpc("daily_question_ids", { p_attempt: id }),
    db.from("answers").select("question_id").eq("attempt_id", id),
  ]);
  const sudah = new Set((jwb ?? []).map((w) => w.question_id as string));
  const sisa = ((ids ?? []) as string[]).filter((q) => !sudah.has(q));
  if (sisa.length) return { id, sisa, dijawab: sudah.size };
  if (!boleh) return null;
  // Semua terjawab tapi belum ditutup (keluar tepat sebelum selesai): tutup, lalu buka yang baru.
  await db.rpc("finish_attempt", { p_attempt: id });
  return soalSesi(db, jumlah, false);
}

// Babak selesai: tutup attempt bila soalnya habis, lalu baca keadaan terbaru.
export async function tutupBabak(db: Db, attemptId: string | null): Promise<AkhirBabak | null> {
  if (attemptId) {
    const { error } = await db.rpc("finish_attempt", { p_attempt: attemptId });
    // Diulang setelah koneksi putus: attempt mungkin sudah tertutup, jadi lanjut saja.
    if (error) console.error("finish_attempt", error.message);
  }
  const { h, stats, habis } = await keadaan(db);
  if (!h) return null;
  const p = posisiBabak(denganKartuHabis(h, habis));
  const tamat = h.hari_ini_tercapai || p.ke > p.dari;
  return {
    tercapai: h.hari_ini_tercapai, streak: h.streak, hari: deret7Hari(stats, h),
    capaian: tamat ? await capaianHari(db) : [], berikut: tamat ? null : p,
  };
}
