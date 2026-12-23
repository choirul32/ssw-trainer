export type Hasil = { ok: boolean; pesan: string; galat?: string[]; tersimpan?: boolean } | null;
export type Aksi = (sebelum: Hasil, form: FormData) => Promise<Hasil>;

// Galat RPC -> pesan untuk admin.
export function gagal(m: string): Hasil {
  const pesan = m.includes("khusus admin") ? "Akses ditolak."
    : m.includes("username sudah") ? "Username sudah dipakai."
    : m.includes("username minimal") ? "Username minimal 3 karakter."
    : m.includes("password minimal") ? "Password minimal 8 karakter."
    : m.includes("belum ada soal terbit") ? "Setujui minimal 1 soal dulu."
    : "Gagal menyimpan. Coba lagi.";
  return { ok: false, pesan };
}
