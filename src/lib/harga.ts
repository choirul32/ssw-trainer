// Harga & masa aktif (keputusan 2026-12-22). Dipakai landing + lembar paket terkunci.
export const HARGA = "Rp 99.000";
export const MASA_AKTIF = "6 bulan";

// Tautan WhatsApp admin; kosong bila NEXT_PUBLIC_ADMIN_WA belum diisi.
export function waAdmin(pesan?: string) {
  const wa = process.env.NEXT_PUBLIC_ADMIN_WA ?? "";
  if (!wa) return "";
  return `https://wa.me/${wa}${pesan ? `?text=${encodeURIComponent(pesan)}` : ""}`;
}
