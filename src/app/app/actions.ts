"use server";

import { createClient } from "@/lib/supabase/server";

// A25.03: dipakai latihan, sesi harian, dan pembahasan simulasi (komponen LaporSoal).
export async function laporSoal(questionId: string, alasan: string, catatan: string): Promise<{ ok?: true; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("lapor_soal", { p_question: questionId, p_alasan: alasan, p_catatan: catatan.slice(0, 500) });
  if (!error) return { ok: true };
  return { error: error.message.includes("terlalu banyak") ? "Batas laporan hari ini tercapai. Coba lagi besok." : "Laporan gagal dikirim." };
}
