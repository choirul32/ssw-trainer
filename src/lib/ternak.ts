// Peternakan di beranda: umur sapi mengikuti streak. Dewasa di hari ke-7, lalu masuk kawanan dan anak sapi baru datang.
export type Suasana = "pagi" | "sore" | "malam";

export const tahapSapi = (streak: number) => (streak > 0 ? ((streak - 1) % 7) + 1 : 0);
export const jumlahKawanan = (streak: number) => Math.floor(Math.max(0, streak - 1) / 7);
export const HARI_KANDANG = 30;
export const HARI_SILO = 100;

// Jam WIB, sama dengan batas hari aplikasi (ADR-07).
export function suasanaWib(kini = new Date()): { suasana: Suasana; sapa: string } {
  const jam = (kini.getUTCHours() + 7) % 24;
  return {
    suasana: jam >= 4 && jam < 15 ? "pagi" : jam >= 15 && jam < 18 ? "sore" : "malam",
    sapa: jam >= 4 && jam < 11 ? "Selamat pagi" : jam >= 11 && jam < 15 ? "Selamat siang" : jam >= 15 && jam < 18 ? "Selamat sore" : "Selamat malam",
  };
}

export function kabarSapi(streak: number, rekor: number): string {
  if (streak <= 0) return `Anak sapi baru menunggumu. ${rekor > 0 ? `Rekormu ${rekor} hari.` : "Belajar hari ini supaya ia tumbuh."}`;
  const t = tahapSapi(streak);
  return t === 7 ? `Sapimu dewasa! Kamu sudah belajar ${streak} hari.` : `Streak ${streak} hari. ${7 - t} hari lagi sapimu dewasa.`;
}

// Setelah target hari ini tercapai (streak baru saja bertambah).
export function kabarTumbuh(streak: number): string {
  if (streak === HARI_KANDANG) return "Kandangmu berdiri. 30 hari belajar!";
  if (streak === HARI_SILO) return "Silo pakan terpasang. 100 hari belajar!";
  const t = tahapSapi(streak);
  if (t === 7) return "Sapimu sudah dewasa. Besok ia bergabung ke kawanan.";
  return t === 1 ? "Anak sapimu mulai tumbuh." : `Sapimu makin besar. ${7 - t} hari lagi dewasa.`;
}
