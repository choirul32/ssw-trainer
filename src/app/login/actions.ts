"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Username / no WA dipetakan ke email sintetis (tanpa daftar mandiri, A06.01).
// Input yang sudah berupa email (akun admin dibuat di dashboard) dipakai apa adanya.
const toEmail = (id: string) => {
  const v = id.trim().toLowerCase().replace(/\s+/g, "");
  return v.includes("@") ? v : `${v}@ssw.invalid`;
};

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

  // 1 akun 1 sesi aktif (ADR-03, grill 2026-12-15): perangkat terbaru menang, perangkat lama keluar.
  const sessionId = randomUUID();
  const { error: claimErr } = await supabase.rpc("claim_session", { p_session: sessionId });
  if (claimErr) {
    await supabase.auth.signOut({ scope: "local" });
    return "Gagal masuk. Coba lagi.";
  }
  (await cookies()).set("ssw_sid", sessionId, {
    httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/app");
}

export async function logout() {
  const supabase = await createClient();
  const jar = await cookies();
  const sid = jar.get("ssw_sid")?.value;
  if (sid) await supabase.rpc("release_session", { p_session: sid });
  jar.delete("ssw_sid");
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
