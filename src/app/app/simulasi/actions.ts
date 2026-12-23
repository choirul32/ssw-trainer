"use server";

import { createClient } from "@/lib/supabase/server";

export type StatusSimulasi = { id: string; sisa: number; dijawab: Record<string, number> };

export type Bahas = { question_id: string; pilihan: number | null; benar: boolean; kunci: number; penjelasan: string | null };

export type HasilSimulasi = { skor: number; detik: number; bahas: Bahas[] };

// Hasil + pembahasan simulasi milik sendiri yang sudah selesai (kunci baru dibuka server setelah attempt selesai).
export async function ambilHasil(attemptId: string, packageId: string): Promise<HasilSimulasi | null> {
  const supabase = await createClient();
  const { data: a } = await supabase
    .from("attempts")
    .select("skor, mulai, selesai")
    .eq("id", attemptId)
    .eq("package_id", packageId)
    .eq("mode", "simulasi")
    .not("selesai", "is", null)
    .maybeSingle();
  if (!a) return null;
  const { data: bahas, error } = await supabase.rpc("attempt_review", { p_attempt: attemptId });
  if (error) return null;
  return { skor: a.skor as number, detik: Math.max(0, Math.round((Date.parse(a.selesai) - Date.parse(a.mulai)) / 1000)), bahas: (bahas ?? []) as Bahas[] };
}

export async function selesaiSimulasi(attemptId: string, packageId: string): Promise<{ hasil?: HasilSimulasi; error?: string }> {
  const supabase = await createClient();
  // Galat finish_attempt diabaikan: bila balasan sebelumnya hilang di jaringan, attempt sudah tertutup dan hasilnya tetap bisa diambil.
  await supabase.rpc("finish_attempt", { p_attempt: attemptId });
  const hasil = await ambilHasil(attemptId, packageId);
  return hasil ? { hasil } : { error: "Gagal menutup simulasi." };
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
