"use server";

import { createClient } from "@/lib/supabase/server";
import type { Hasil } from "../app/latihan/actions";

// X.13: tanpa login. Server hanya menjawab untuk 20 soal coba (fungsi trial_answer).
export async function jawabCoba(questionId: string, pilihan: number): Promise<{ hasil?: Hasil; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("trial_answer", { p_question: questionId, p_pilihan: pilihan });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) return { error: "Jawaban tidak bisa diperiksa." };
  return { hasil: { benar: row.benar, kunci: row.kunci, penjelasan: row.penjelasan } };
}
