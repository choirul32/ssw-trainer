"use server";

import { createClient } from "@/lib/supabase/server";
import { muatBabak, tutupBabak, type AkhirBabak, type Muatan } from "./muat";

export async function ambilBabak(): Promise<Muatan> {
  return muatBabak(await createClient());
}

export async function akhiriBabak(attemptId: string | null): Promise<AkhirBabak | null> {
  return tutupBabak(await createClient(), attemptId);
}
