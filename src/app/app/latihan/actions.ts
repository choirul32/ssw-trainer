"use server";

import { createClient } from "@/lib/supabase/server";

export type Hasil = { benar: boolean; kunci: number; penjelasan: string | null };

// Latihan terbuka dilanjutkan server (migrasi 0022); dijawab = soal yang sudah dijawab di attempt itu.
export async function mulaiLatihan(packageId: string): Promise<{ id?: string; dijawab?: string[]; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("start_attempt", { p_package: packageId, p_mode: "latihan" });
  if (error || !data) return { error: "Tidak bisa memulai latihan." };
  const { data: jwb } = await supabase.from("answers").select("question_id").eq("attempt_id", data as string);
  return { id: data as string, dijawab: (jwb ?? []).map((w) => w.question_id as string) };
}

export async function jawab(
  attemptId: string,
  questionId: string,
  pilihan: number,
): Promise<{ hasil?: Hasil; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_answer", {
    p_attempt: attemptId,
    p_question: questionId,
    p_pilihan: pilihan,
  });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) return { error: "Jawaban tidak bisa disimpan." };
  return { hasil: { benar: row.benar, kunci: row.kunci, penjelasan: row.penjelasan } };
}

export async function selesaiLatihan(attemptId: string): Promise<{ skor?: number; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("finish_attempt", { p_attempt: attemptId });
  if (error) return { error: "Gagal menutup latihan." };
  return { skor: data as number };
}
