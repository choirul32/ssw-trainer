"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function selesaiLaporan(form: FormData) {
  const supabase = await createClient();
  await supabase.rpc("admin_selesai_laporan", { p_question: String(form.get("soal")) });
  revalidatePath("/admin", "layout");
}
