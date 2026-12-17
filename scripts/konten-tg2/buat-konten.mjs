// Gabung mentah.json + suntingan-*.json -> supabase/content/tg2-chikusan.json (dimuat oleh muat.mjs)
// Pakai: node scripts/konten-tg2/buat-konten.mjs <URL proyek Supabase>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const baca = (f) => JSON.parse(readFileSync(join(here, f), "utf8"));
const mentah = baca("mentah.json"), sSoal = baca("suntingan-soal.json"), sIstilah = baca("suntingan-istilah.json");
const url = process.argv[2]?.replace(/\/$/, "");
if (!url) throw new Error("URL proyek wajib");

// Koreksi bacaan hasil review (2026-12-16).
const KOREKSI = [
  ["豚丹毒[ぶたたんどく]", "豚丹毒[とんたんどく]"],
  ["密飼[みっし]い", "密飼[みつが]い"],
  // 10日 = とおか hanya bila tidak didahului angka lain (210日 tetap にち).
  [/(?<![0-9０-９])10日間\[にちかん\]/g, "10日間[とおかかん]"],
  [/(?<![0-9０-９])10日\[にち\]/g, "10日[とおか]"],
];
const kor = (s) => KOREKSI.reduce((t, [a, b]) => (typeof a === "string" ? t.split(a).join(b) : t.replace(a, b)), s);
const FURIGANA_ISTILAH = { 116: "みつがい", 129: "ひらがい" };
const adaKanji = (s) => /[々一-鿿]/.test(s);

const PAKET = [
  "Paket 1: Dasar Peternakan & Sapi Perah",
  "Paket 2: Reproduksi Sapi & Peternakan Babi",
  "Paket 3: Ayam Petelur/Pedaging & Pakan",
  "Paket 4: Soal Hitungan & Penyakit Menular",
  "Paket 5: Mesin, Keselamatan Kerja & UU Ketenagakerjaan",
];
const GAMBAR = { "sapi-ukur": `${url}/storage/v1/object/public/gambar-soal/tg2/sapi-ukur.svg`, "ayam-cerna": `${url}/storage/v1/object/public/gambar-soal/tg2/ayam-cerna.svg` };

const soal = mentah.soal.map((q) => {
  const s = sSoal[q.id];
  if (!s || s.opsi.length !== q.opsi.length || s.terjemahan.opsi.length !== q.opsi.length) throw new Error(`soal ${q.id}`);
  return {
    paket: q.paket, urutan: (q.id - 1) % 12 + 1, teks: kor(s.teks), opsi: s.opsi.map(kor), kunci: q.kunci,
    penjelasan: q.penjelasan, gambar: q.gambar ? GAMBAR[q.gambar] : null, terj_teks: s.terjemahan.teks, terj_opsi: s.terjemahan.opsi,
  };
});
const istilah = mentah.istilah.map((k) => ({
  kanji: k.kanji,
  furigana: adaKanji(k.kanji) ? (FURIGANA_ISTILAH[k.id] ?? k.furigana) : null,
  arti: k.arti, kategori: k.kategori,
  contoh_ja: kor(sIstilah[k.id]?.contoh_ja ?? k.contoh_ja), contoh_id: k.contoh_id,
}));
const sisa = soal.flatMap((q) => [q.teks, ...q.opsi]).concat(istilah.map((k) => k.contoh_ja))
  .filter((t) => adaKanji(t.replace(/[々一-鿿]+\[[^\]]+\]/g, "")));
if (sisa.length) throw new Error("kanji tanpa furigana: " + sisa.join("\n"));

const out = { sektor: "畜産業", paket: PAKET.map((judul, i) => ({ judul, gratis: i === 0 })), soal, istilah };
const tujuan = join(here, "../../supabase/content/tg2-chikusan.json");
mkdirSync(dirname(tujuan), { recursive: true });
writeFileSync(tujuan, JSON.stringify(out, null, 1) + "\n");
console.log(soal.length, "soal,", istilah.length, "istilah ->", tujuan);
