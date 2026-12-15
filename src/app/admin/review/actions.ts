"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function setStatusSoal(form: FormData) {
  const ids = form.getAll("id").map(String);
  const status = form.get("status") === "published" ? "published" : "draft";
  if (!ids.length) return;
  const supabase = await createClient();
  await supabase.rpc("admin_set_status_soal", { p_ids: ids, p_status: status });
  revalidatePath("/admin/review", "layout");
}

export async function terbitPaket(form: FormData) {
  const supabase = await createClient();
  await supabase.rpc("admin_terbit_paket", { p_paket: String(form.get("paket")), p_terbit: form.get("terbit") === "1" });
  revalidatePath("/admin/review", "layout");
}

export async function gratisPaket(form: FormData) {
  const supabase = await createClient();
  await supabase.rpc("admin_gratis_paket", { p_paket: String(form.get("paket")), p_gratis: form.get("gratis") === "1" });
  revalidatePath("/admin/review", "layout");
}
