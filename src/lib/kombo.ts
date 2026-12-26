// Kombo jawaban benar beruntun + kalimat reaksi (redesign v2). Salah = hitungan ulang, tanpa hukuman.
export type Kombo = { benar: number; salah: number }; // panjang rentetan benar / salah yang sedang berjalan
export const KOMBO_AWAL: Kombo = { benar: 0, salah: 0 };
export const KOMBO_TAMPIL = 3; // angka dan warna matahari mulai tampil

export const langkahKombo = (k: Kombo, benar: boolean): Kombo =>
  benar ? { benar: k.benar + 1, salah: 0 } : { benar: 0, salah: k.salah + 1 };

const TONGGAK: Record<number, string> = { 3: "Tiga beruntun!", 5: "Lima beruntun. Mantap!", 10: "Sepuluh beruntun!" };
const BIASA = ["Benar!", "Tepat.", "Betul sekali.", "Kamu paham ini."];
const BELUM = ["Belum tepat.", "Hampir. Cek kuncinya.", "Belum kena. Ini alasannya."];

// lama/baru = kombo sebelum/sesudah jawaban ini; n = nomor urut soal, untuk variasi.
export function kalimatReaksi(lama: Kombo, baru: Kombo, n: number, pernahSalah = false): string {
  if (baru.salah >= 2) return "Yang ini memang sulit. Baca pelan-pelan.";
  if (baru.salah) return BELUM[n % BELUM.length];
  if (pernahSalah) return "Dulu salah, sekarang benar.";
  return TONGGAK[baru.benar] ?? (lama.salah ? "Nah, kembali benar." : BIASA[n % BIASA.length]);
}
