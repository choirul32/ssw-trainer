"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Hasil = string | null;
const pesan = (m: string) =>
  m.includes("khusus admin") ? "Akses ditolak."
  : m.includes("username sudah") ? "Username sudah dipakai."
  : m.includes("minimal") ? m
  : "Gagal. Coba lagi.";

export async function buatAkun(_: Hasil, form: FormData): Promise<Hasil> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_buat_akun", {
    p_username: String(form.get("username") ?? ""),
    p_nama: String(form.get("nama") ?? ""),
    p_no_wa: String(form.get("no_wa") ?? ""),
    p_password: String(form.get("password") ?? ""),
    p_hari: Number(form.get("hari") ?? 0),
  });
  if (error) return pesan(error.message);
  revalidatePath("/admin");
  return null;
}

export async function aturMasaAktif(form: FormData) {
  const supabase = await createClient();
  await supabase.rpc("admin_atur_masa_aktif", { p_user: String(form.get("id")), p_hari: Number(form.get("hari")) });
  revalidatePath("/admin");
}

export async function resetPerangkat(form: FormData) {
  const supabase = await createClient();
  await supabase.rpc("admin_kill_session", { p_user: String(form.get("id")) });
  revalidatePath("/admin");
}

export async function resetPassword(form: FormData) {
  const supabase = await createClient();
  await supabase.rpc("admin_reset_password", { p_user: String(form.get("id")), p_password: String(form.get("password") ?? "") });
  revalidatePath("/admin");
}
