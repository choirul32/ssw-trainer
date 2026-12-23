"use server";

import { ringkasanHari, sisaHarian, type SisaHarian } from "@/lib/harian";
import { createClient } from "@/lib/supabase/server";

export async function ambilSisa(): Promise<SisaHarian | null> {
  const supabase = await createClient();
  const h = await ringkasanHari(supabase);
  return h && sisaHarian(supabase, h);
}
