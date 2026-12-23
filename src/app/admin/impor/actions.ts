"use server";

import { createClient } from "@/lib/supabase/server";
import { parseImpor } from "@/lib/impor-soal";
import type { Hasil } from "../hasil";

// mode "periksa": hanya validasi. mode "impor": validasi lalu simpan sebagai draft.
export async function imporSoal(_: Hasil, form: FormData): Promise<Hasil> {
  const file = form.get("file");
  const isi = file instanceof File && file.size > 0 ? await file.text() : String(form.get("teks") ?? "");
  const sektor = String(form.get("sektor") ?? "").trim();
  const paket = String(form.get("paket") ?? "").trim();
  if (!sektor || !paket) return { ok: false, pesan: "Isi sektor dan paket." };

  const { soal, galat } = parseImpor(isi);
  if (galat.length) return { ok: false, pesan: `${galat.length} masalah ditemukan. Tidak ada yang disimpan.`, galat: galat.slice(0, 20) };
  if (form.get("mode") !== "impor") return { ok: true, pesan: `${soal.length} soal valid. Tekan Impor untuk menyimpan.` };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_impor_soal", { p_sektor: sektor, p_paket: paket, p_soal: soal });
  if (error) return { ok: false, pesan: error.message.includes("khusus admin") ? "Akses ditolak." : "Gagal menyimpan. Tidak ada yang berubah." };
  return { ok: true, pesan: `${data} soal diimpor ke "${paket}" sebagai draft. Soal draft lama di paket ini diganti; soal terbit tetap.`, tersimpan: true };
}
