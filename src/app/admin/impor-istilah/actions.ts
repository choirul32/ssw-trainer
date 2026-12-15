"use server";

import { createClient } from "@/lib/supabase/server";
import { parseIstilah } from "@/lib/impor-istilah";

export type StateIstilah = { ok: boolean; pesan: string; galat: string[] } | null;

export async function imporIstilah(_: StateIstilah, form: FormData): Promise<StateIstilah> {
  const file = form.get("file");
  const isi = file instanceof File && file.size > 0 ? await file.text() : String(form.get("teks") ?? "");
  const { istilah, galat } = parseIstilah(isi);
  if (galat.length) return { ok: false, pesan: `${galat.length} masalah ditemukan. Tidak ada yang disimpan.`, galat: galat.slice(0, 20) };
  if (form.get("mode") !== "impor") return { ok: true, pesan: `${istilah.length} istilah valid. Tekan Impor untuk menyimpan.`, galat: [] };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_impor_istilah", { p_istilah: istilah });
  if (error) return { ok: false, pesan: error.message.includes("khusus admin") ? "Akses ditolak." : "Gagal menyimpan. Tidak ada yang berubah.", galat: [] };
  return { ok: true, pesan: `${data} istilah baru diimpor dan langsung terbit (${istilah.length - Number(data)} duplikat dilewati).`, galat: [] };
}
