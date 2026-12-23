"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const batas = (v: FormDataEntryValue | null) => Math.min(200, Math.max(0, Math.round(Number(v) || 0)));

// Target harian disimpan di user_settings (RLS: hanya milik sendiri).
export async function simpanTarget(form: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  const { error } = await supabase.from("user_settings").upsert({ user_id: user.id, target_kartu: batas(form.get("kartu")), target_soal: batas(form.get("soal")) });
  if (error) return { ok: false };
  revalidatePath("/app", "layout");
  return { ok: true };
}

// Pengingat harian: simpan jam (WIB) + langganan push perangkat ini. jam = null -> matikan.
export async function simpanPengingat(jam: number | null, sub: { endpoint: string; p256dh: string; auth: string } | null) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  const j = jam === null ? null : Math.min(23, Math.max(0, Math.round(jam)));
  const { error } = await supabase.from("user_settings").upsert({ user_id: user.id, pengingat_jam: j }, { onConflict: "user_id" });
  if (error) return { ok: false };
  if (sub && j !== null) {
    await supabase.from("push_subscriptions").upsert({ user_id: user.id, ...sub }, { onConflict: "endpoint" });
  } else if (sub) {
    await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
  }
  return { ok: true };
}
