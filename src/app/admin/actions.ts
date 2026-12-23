"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { gagal, type Hasil } from "./hasil";

const teks = (form: FormData, k: string) => String(form.get(k) ?? "").trim();

// Isian kosong / bukan bilangan bulat = null. Jangan jadi 0: 0 hari berarti menonaktifkan akun.
function hari(form: FormData, min: number) {
  const isi = teks(form, "hari");
  const n = Number(isi);
  return isi !== "" && Number.isInteger(n) && n >= min && n <= 3650 ? n : null;
}

async function jalankan(rpc: string, arg: Record<string, unknown>, pesan: string): Promise<Hasil> {
  const supabase = await createClient();
  const { error } = await supabase.rpc(rpc, arg);
  if (error) return gagal(error.message);
  revalidatePath("/admin");
  return { ok: true, pesan };
}

export async function buatAkun(_: Hasil, form: FormData): Promise<Hasil> {
  const h = hari(form, 0);
  if (h === null) return { ok: false, pesan: "Masa aktif harus 0 sampai 3650 hari." };
  return jalankan("admin_buat_akun", {
    p_username: teks(form, "username"),
    p_nama: teks(form, "nama"),
    p_no_wa: teks(form, "no_wa"),
    p_password: String(form.get("password") ?? ""),
    p_hari: h,
  }, "Akun dibuat. Kirim username dan password di atas ke siswa sebelum menutup lembar ini.");
}

export async function tambahMasaAktif(_: Hasil, form: FormData): Promise<Hasil> {
  const h = hari(form, 1);
  if (h === null) return { ok: false, pesan: "Isi 1 sampai 3650 hari." };
  return jalankan("admin_atur_masa_aktif", { p_user: teks(form, "id"), p_hari: h }, `Masa aktif ditambah ${h} hari.`);
}

export async function nonaktifkan(_: Hasil, form: FormData): Promise<Hasil> {
  return jalankan("admin_atur_masa_aktif", { p_user: teks(form, "id"), p_hari: 0 }, "Akun dinonaktifkan.");
}

export async function resetPerangkat(_: Hasil, form: FormData): Promise<Hasil> {
  return jalankan("admin_kill_session", { p_user: teks(form, "id") }, "Siswa dikeluarkan dari perangkatnya.");
}

export async function resetPassword(_: Hasil, form: FormData): Promise<Hasil> {
  return jalankan("admin_reset_password", { p_user: teks(form, "id"), p_password: String(form.get("password") ?? "") },
    "Password diganti. Siswa wajib membuat password sendiri saat login.");
}
