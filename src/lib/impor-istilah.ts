// Parser impor istilah (X.21): JSON atau CSV -> daftar istilah. CSV header: kanji, furigana, arti, kategori.
import { parseCsv } from "./impor-soal";

export type IstilahImpor = { kanji: string; furigana?: string; arti: string; kategori?: string };
const MAKS = 2000;

export function parseIstilah(isi: string): { istilah: IstilahImpor[]; galat: string[] } {
  const t = isi.trim();
  if (!t) return { istilah: [], galat: ["File kosong."] };
  let mentah: Record<string, unknown>[];
  try {
    if (t.startsWith("[") || t.startsWith("{")) {
      const j = JSON.parse(t);
      mentah = Array.isArray(j) ? j : Array.isArray(j?.istilah) ? j.istilah : [];
    } else {
      const [head, ...rows] = parseCsv(t);
      const h = (head ?? []).map((x) => x.trim().toLowerCase());
      mentah = rows.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ""])));
    }
  } catch {
    return { istilah: [], galat: ["JSON tidak valid."] };
  }
  if (mentah.length === 0) return { istilah: [], galat: ["Tidak ada istilah ditemukan."] };
  if (mentah.length > MAKS) return { istilah: [], galat: [`Maksimal ${MAKS} istilah per impor.`] };
  const istilah: IstilahImpor[] = [];
  const galat: string[] = [];
  mentah.forEach((m, i) => {
    const s = (k: string) => String(m?.[k] ?? "").trim();
    const arti = s("arti") || s("arti_id");
    if (!s("kanji")) galat.push(`Baris ${i + 1}: kanji kosong.`);
    else if (!arti) galat.push(`Baris ${i + 1}: arti kosong.`);
    else istilah.push({ kanji: s("kanji"), furigana: s("furigana") || undefined, arti, kategori: s("kategori") || undefined });
  });
  return { istilah, galat };
}
