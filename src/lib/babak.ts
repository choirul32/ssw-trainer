// Sesi harian dibagi babak ±10 item (kartu lalu soal). Posisi dihitung dari jumlah kartu/soal hari ini,
// jadi berhenti lalu lanjut lagi (atau belajar di luar sesi) tidak butuh catatan tambahan.
export type Posisi = {
  ke: number; dari: number;       // babak sekarang (mulai 1) dan jumlah babak; ke > dari = semua selesai
  kartu: number; soal: number;    // sisa di babak ini
  isi: number; selesai: number;   // jumlah item babak ini dan yang sudah dikerjakan
};

const bagi = (target: number, j: number, n: number) => Math.ceil((target * j) / n);
const jepit = (x: number, maks: number) => Math.min(Math.max(x, 0), maks);

export function posisiBabak(h: { kartu: number; soal: number; target_kartu: number; target_soal: number }): Posisi {
  const dari = Math.max(1, Math.round((h.target_kartu + h.target_soal) / 10));
  for (let j = 1; j <= dari; j++) {
    const [k0, k1] = [bagi(h.target_kartu, j - 1, dari), bagi(h.target_kartu, j, dari)];
    const [s0, s1] = [bagi(h.target_soal, j - 1, dari), bagi(h.target_soal, j, dari)];
    if (h.kartu >= k1 && h.soal >= s1) continue;
    const kartu = jepit(k1 - h.kartu, k1 - k0);
    const soal = jepit(s1 - h.soal, s1 - s0);
    const isi = k1 - k0 + (s1 - s0);
    return { ke: j, dari, kartu, soal, isi, selesai: isi - kartu - soal };
  }
  return { ke: dari + 1, dari, kartu: 0, soal: 0, isi: 0, selesai: 0 };
}

export const isiBabak = (p: { kartu: number; soal: number }) =>
  [p.kartu > 0 && `${p.kartu} kartu`, p.soal > 0 && `${p.soal} soal`].filter(Boolean).join(", lalu ");
