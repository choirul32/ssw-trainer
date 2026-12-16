"use server";

import { createClient } from "@/lib/supabase/server";

export type StatusSimulasi = { id: string; sisa: number; dijawab: Record<string, number> };

export type Bahas = { question_id: string; pilihan: number | null; benar: boolean; kunci: number; penjelasan: string | null };

// Tutup simulasi lalu ambil pembahasan (kunci baru dibuka server setelah attempt selesai).
export async function selesaiSimulasi(attemptId: string): Promise<{ skor?: number; bahas?: Bahas[]; error?: string }> {
  const supabase = await createClient();
  const { data: skor, error } = await supabase.rpc("finish_attempt", { p_attempt: attemptId });
  if (error) return { error: "Gagal menutup simulasi." };
  const { data } = await supabase.rpc("attempt_review", { p_attempt: attemptId });
  return { skor: skor as number, bahas: (data ?? []) as Bahas[] };
}

export async function mulaiSimulasi(packageId: string): Promise<{ status?: StatusSimulasi; error?: string }> {
  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("start_attempt", { p_package: packageId, p_mode: "simulasi" });
  if (error || !id) return { error: "Tidak bisa memulai simulasi." };
  const { data } = await supabase.rpc("attempt_state", { p_attempt: id as string });
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return { error: "Tidak bisa memulai simulasi." };
  return { status: { id: id as string, sisa: row.sisa_detik, dijawab: row.dijawab } };
}
