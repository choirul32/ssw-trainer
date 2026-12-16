"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const batas = (v: FormDataEntryValue | null) => Math.min(200, Math.max(0, Math.round(Number(v) || 0)));

// Target harian disimpan di user_settings (RLS: hanya milik sendiri).
export async function simpanTarget(form: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("user_settings").upsert({ user_id: user.id, target_kartu: batas(form.get("kartu")), target_soal: batas(form.get("soal")) });
  revalidatePath("/app", "layout");
}
