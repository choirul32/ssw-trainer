"use server";

import { createClient } from "@/lib/supabase/server";
import { parseImpor } from "@/lib/impor-soal";

export type StateImpor = { ok: boolean; pesan: string; galat: string[] } | null;

// mode "periksa": hanya validasi. mode "impor": validasi lalu simpan sebagai draft.
export async function imporSoal(_: StateImpor, form: FormData): Promise<StateImpor> {
  const file = form.get("file");
  const isi = file instanceof File && file.size > 0 ? await file.text() : String(form.get("teks") ?? "");
  const sektor = String(form.get("sektor") ?? "").trim();
  const paket = String(form.get("paket") ?? "").trim();
  if (!sektor || !paket) return { ok: false, pesan: "Isi sektor dan paket.", galat: [] };

  const { soal, galat } = parseImpor(isi);
  if (galat.length) return { ok: false, pesan: `${galat.length} masalah ditemukan. Tidak ada yang disimpan.`, galat: galat.slice(0, 20) };
  if (form.get("mode") !== "impor") return { ok: true, pesan: `${soal.length} soal valid. Tekan Impor untuk menyimpan.`, galat: [] };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_impor_soal", { p_sektor: sektor, p_paket: paket, p_soal: soal });
  if (error) return { ok: false, pesan: error.message.includes("khusus admin") ? "Akses ditolak." : "Gagal menyimpan. Tidak ada yang berubah.", galat: [] };
  return { ok: true, pesan: `${data} soal diimpor ke "${paket}" sebagai draft. Soal draft lama di paket ini diganti; soal terbit tetap.`, galat: [] };
}
