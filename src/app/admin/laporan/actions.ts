"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { gagal, type Hasil } from "../hasil";

export async function selesaiLaporan(_: Hasil, form: FormData): Promise<Hasil> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_selesai_laporan", { p_question: String(form.get("soal")) });
  if (error) return gagal(error.message);
  revalidatePath("/admin", "layout");
  return { ok: true, pesan: "Laporan selesai." };
}
