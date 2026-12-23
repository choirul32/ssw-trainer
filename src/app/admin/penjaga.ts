import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Dipakai semua halaman admin: bukan admin -> /app. Data tetap dijaga is_admin() di tiap RPC.
export async function khususAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "admin") redirect("/app");
  return supabase;
}
