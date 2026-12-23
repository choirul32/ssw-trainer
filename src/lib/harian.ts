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
