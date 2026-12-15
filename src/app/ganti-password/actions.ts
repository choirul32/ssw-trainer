"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function gantiPassword(_: string | null, form: FormData): Promise<string | null> {
  const pw = String(form.get("password") ?? "");
  const ulang = String(form.get("ulang") ?? "");
  if (pw.length < 8) return "Password minimal 8 karakter.";
  if (pw !== ulang) return "Konfirmasi password tidak sama.";

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: pw });
  if (error) return "Gagal mengganti password. Coba password lain.";
  await supabase.rpc("password_changed");
  redirect("/app");
}
