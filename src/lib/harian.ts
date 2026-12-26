import type { createClient } from "@/lib/supabase/server";

type Db = Awaited<ReturnType<typeof createClient>>;
export type Ringkas = { kartu: number; soal: number; target_kartu: number; target_soal: number; streak: number; hari_ini_tercapai: boolean };
export type SisaHarian = { kartu: number; soal: number; kartuHabis: boolean };

export async function ringkasanHari(db: Db): Promise<Ringkas | null> {
  const { data } = await db.rpc("ringkasan_hari");
  return ((Array.isArray(data) ? data[0] : data) as Ringkas | undefined) ?? null;
}

// Sisa target hari ini. kartuHabis: target kartu belum tercapai, tapi tidak ada lagi kartu yang bisa
// dibuka hari ini (kartu yang sudah dinilai baru jatuh tempo besok atau sesudahnya).
export async function sisaHarian(db: Db, h: Ringkas): Promise<SisaHarian> {
  const kartu = Math.max(0, h.target_kartu - h.kartu);
  const soal = Math.max(0, h.target_soal - h.soal);
  if (kartu === 0) return { kartu, soal, kartuHabis: false };
  const { data, error } = await db.rpc("next_cards", { p_limit: 1, p_sektor: null, p_balik: true, p_arah: "kanji_arti" });
  return { kartu, soal, kartuHabis: !error && (data ?? []).length === 0 };
}

export type Capaian = { jenis: "istilah" | "soal"; teks: string; arti: string | null };

// Data pelengkap: bila gagal dimuat, layar tetap tampil tanpa bagian itu.
export async function rekorStreak(db: Db): Promise<number> {
  const { data } = await db.rpc("rekor_streak");
  return typeof data === "number" ? data : 0;
}

export async function capaianHari(db: Db): Promise<Capaian[]> {
  const { data } = await db.rpc("capaian_hari");
  return (data ?? []) as Capaian[];
}

// Soal yang jawaban terakhir siswa ini salah. RLS menyembunyikan simulasi yang masih berjalan.
export async function soalPernahSalah(db: Db, ids: string[]): Promise<string[]> {
  if (!ids.length) return [];
  const { data: { user } } = await db.auth.getUser();
  if (!user) return [];
  const { data } = await db
    .from("answers")
    .select("question_id, benar, attempts!inner(user_id)")
    .eq("attempts.user_id", user.id)
    .in("question_id", ids)
    .order("dijawab_pada", { ascending: false });
  const terakhir = new Map<string, boolean>();
  for (const w of data ?? []) if (!terakhir.has(w.question_id)) terakhir.set(w.question_id, w.benar);
  return [...terakhir].filter(([, benar]) => !benar).map(([id]) => id);
}
