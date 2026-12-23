// Harga, masa aktif, isi paket (keputusan 2026-12-22). Dipakai landing, akhir coba, lembar paket terkunci.
export const HARGA = "Rp 99.000";
export const MASA_AKTIF = "6 bulan";
export const HARI_AKTIF = 184; // 6 bulan terpanjang; isian bawaan di form admin
export const ISI_PAKET = [
  "5 paket soal peternakan (畜産業), Paket 1 gratis",
  "Simulasi ujian dengan timer + pembahasan tiap soal",
  "Kartu istilah 240 kata, furigana + terjemahan Indonesia",
  "Pengingat harian dan progres belajar",
];

// Tautan WhatsApp admin; kosong bila NEXT_PUBLIC_ADMIN_WA belum diisi.
export function waAdmin(pesan?: string) {
  const wa = process.env.NEXT_PUBLIC_ADMIN_WA ?? "";
  if (!wa) return "";
  return `https://wa.me/${wa}${pesan ? `?text=${encodeURIComponent(pesan)}` : ""}`;
}
