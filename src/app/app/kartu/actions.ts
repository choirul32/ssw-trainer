"use server";

import { createClient } from "@/lib/supabase/server";

// Mode balik: arti + contoh ikut dikirim (dinilai sendiri). Pilihan ganda: arti/contoh null sampai dijawab.
export type Kartu = {
  term_id: string; kanji: string; furigana: string | null; opsi: string[]; baru: boolean;
  arti: string | null; contoh_ja: string | null; contoh_id: string | null;
  tanya: string | null; // arah arti_kanji: arti ditanyakan, opsi = kanji
};
export type HasilKartu = { benar: boolean; arti: string; kotak: number; jatuh_tempo: string; contoh_ja: string | null; contoh_id: string | null; jawaban: string };
export type Arah = "kanji_arti" | "arti_kanji" | "kanji_furigana";
export type Sektor = { id: string; nama: string; jumlah: number };

export async function ambilKartu(limit = 20, sektor: string | null = null, balik = false, arah: Arah = "kanji_arti"): Promise<{ kartu?: Kartu[]; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("next_cards", { p_limit: limit, p_sektor: sektor, p_balik: balik, p_arah: arah });
  if (error) return { error: "Kartu tidak bisa dimuat." };
  return { kartu: (data ?? []) as Kartu[] };
}

export async function ambilSektor(): Promise<Sektor[]> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("sektor_kartu");
  return (data ?? []) as Sektor[];
}

export async function jawabKartu(termId: string, arti: string, arah: Arah = "kanji_arti"): Promise<{ hasil?: HasilKartu; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("answer_card", { p_term: termId, p_arti: arti, p_arah: arah });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) return { error: "Jawaban tidak bisa disimpan." };
  return { hasil: row as HasilKartu };
}

export async function nilaiKartu(termId: string, hafal: boolean): Promise<{ ok?: true; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("nilai_kartu", { p_term: termId, p_hafal: hafal });
  if (error) return { error: "Nilai tidak bisa disimpan." };
  return { ok: true };
}
