"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Username / no WA dipetakan ke email sintetis (tanpa daftar mandiri, A06.01).
const toEmail = (id: string) => `${id.trim().toLowerCase().replace(/\s+/g, "")}@ssw.invalid`;

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const id = String(form.get("id") ?? "");
  const password = String(form.get("password") ?? "");
  if (!id || !password) return "Isi username dan password.";

  const supabase = await createClient();
  const key = toEmail(id);
  // Rate limit (A06.08): 5 gagal / 15 menit per username.
  const { data: blocked } = await supabase.rpc("login_blocked", { p_id: key });
  if (blocked) return "Terlalu banyak percobaan. Coba lagi 15 menit lagi atau hubungi admin.";

  const { error } = await supabase.auth.signInWithPassword({ email: key, password });
  if (error) {
    await supabase.rpc("login_fail", { p_id: key });
    return "Username atau password salah.";
  }
  await supabase.rpc("login_ok", { p_id: key });

  // 1 akun 1 sesi aktif (ADR-03): tolak bila perangkat lain masih aktif.
  const sessionId = randomUUID();
  const { data: ok } = await supabase.rpc("claim_session", { p_session: sessionId });
  if (!ok) {
    await supabase.auth.signOut();
    return "Akun ini sedang dipakai di perangkat lain. Keluar dari sana dulu, atau hubungi admin.";
  }
  (await cookies()).set("ssw_sid", sessionId, { httpOnly: true, sameSite: "lax", secure: true, path: "/" });
  redirect("/app");
}

export async function logout() {
  const supabase = await createClient();
  const jar = await cookies();
  const sid = jar.get("ssw_sid")?.value;
  if (sid) await supabase.rpc("release_session", { p_session: sid });
  jar.delete("ssw_sid");
  await supabase.auth.signOut();
  redirect("/login");
}
