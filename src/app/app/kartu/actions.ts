"use server";

import { createClient } from "@/lib/supabase/server";

export type Kartu = { term_id: string; kanji: string; furigana: string | null; opsi: string[]; baru: boolean };
export type HasilKartu = { benar: boolean; arti: string; kotak: number; jatuh_tempo: string };

export async function ambilKartu(limit = 20): Promise<{ kartu?: Kartu[]; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("next_cards", { p_limit: limit });
  if (error) return { error: "Kartu tidak bisa dimuat." };
  return { kartu: (data ?? []) as Kartu[] };
}

export async function jawabKartu(termId: string, arti: string): Promise<{ hasil?: HasilKartu; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("answer_card", { p_term: termId, p_arti: arti });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) return { error: "Jawaban tidak bisa disimpan." };
  return { hasil: row as HasilKartu };
}
