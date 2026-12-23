"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { gagal, type Hasil } from "../hasil";

async function jalankan(rpc: string, arg: Record<string, unknown>, pesan: string): Promise<Hasil> {
  const supabase = await createClient();
  const { error } = await supabase.rpc(rpc, arg);
  if (error) return gagal(error.message);
  revalidatePath("/admin", "layout");
  return { ok: true, pesan };
}

export async function setStatusSoal(_: Hasil, form: FormData): Promise<Hasil> {
  const ids = form.getAll("id").map(String);
  if (!ids.length) return { ok: false, pesan: "Tidak ada soal yang dipilih." };
  return jalankan("admin_set_status_soal", { p_ids: ids, p_status: form.get("status") === "published" ? "published" : "draft" }, "Status soal disimpan.");
}

export async function terbitPaket(_: Hasil, form: FormData): Promise<Hasil> {
  return jalankan("admin_terbit_paket", { p_paket: String(form.get("paket")), p_terbit: form.get("terbit") === "1" }, "Status paket disimpan.");
}

export async function gratisPaket(_: Hasil, form: FormData): Promise<Hasil> {
  return jalankan("admin_gratis_paket", { p_paket: String(form.get("paket")), p_gratis: form.get("gratis") === "1" }, "Tanda gratis disimpan.");
}
