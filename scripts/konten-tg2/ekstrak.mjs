// Ekstrak KOTOBA_240 + CBT_BANK_60 dari HTML KotobaMaster lepas -> JSON mentah (furigana sudah format ADR-01).
// Pakai: node scripts/konten-tg2/ekstrak.mjs "<path html>"  (menulis scripts/konten-tg2/mentah.json + svg/*.svg)
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(process.argv[2], "utf8");

const ambilBlok = (nama, buka, tutup) => {
  const i = html.indexOf(`const ${nama} =`);
  const a = html.indexOf(buka, i);
  let d = 0;
  for (let j = a; j < html.length; j++) {
    if (html[j] === buka) d++;
    else if (html[j] === tutup && --d === 0) return html.slice(a, j + 1);
  }
  throw new Error(nama);
};
const ambilSvg = (nama) => {
  const i = html.indexOf(`const ${nama} =`);
  const a = html.indexOf("`", i);
  return html.slice(a + 1, html.indexOf("`", a + 1)).trim();
};

const SVG = { SVG_COW_MEASURE: "sapi-ukur", SVG_CHICKEN_DIGEST: "ayam-cerna" };
const kotoba = new Function(`return ${ambilBlok("KOTOBA_240", "[", "]")}`)();
const bank = new Function(...Object.keys(SVG), `return ${ambilBlok("CBT_BANK_60", "[", "]")}`)(...Object.values(SVG));

// <ruby>X<rt>y</rt></ruby> -> X[y]. Base campuran dirapikan: awalan non-kanji & okurigana di akhir keluar dari kurung.
const KANJI = /[々〆ヶ一-鿿豈-﫿]/;
const keHira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export function rubyKeAdr(s) {
  return s.replace(/<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g, (_, base, rt) => {
    if (!rt || !KANJI.test(base)) return base;
    let depan = "", belakang = "";
    while (base && !KANJI.test(base[0])) {
      const c = base[0];
      if (keHira(rt[0] ?? "") === keHira(c)) rt = rt.slice(1);
      depan += c; base = base.slice(1);
    }
    while (base && !KANJI.test(base.at(-1))) {
      const c = base.at(-1);
      if (rt.at(-1) === keHira(c)) rt = rt.slice(0, -1);
      belakang = c + belakang; base = base.slice(0, -1);
    }
    return `${depan}${base}[${rt}]${belakang}`;
  });
}

const svgBersih = (s) => s.replace(/ class="[^"]*"/, ' xmlns="http://www.w3.org/2000/svg"').replace(/ marker-end="[^"]*"/g, "").replace(/<!--.*?-->\s*/g, "");
mkdirSync(join(here, "svg"), { recursive: true });
// SVG di git sudah disunting tangan (petunjuk jawaban dihapus): jangan ditimpa.
for (const [nama, file] of Object.entries(SVG)) {
  const tujuan = join(here, "svg", `${file}.svg`);
  if (!existsSync(tujuan)) writeFileSync(tujuan, svgBersih(ambilSvg(nama)) + "\n");
}

const out = {
  istilah: kotoba.map((k) => ({ id: k.id, hari: k.day, kategori: k.cat, kanji: k.kanji, furigana: k.hira, arti: k.idMean, contoh_ja: rubyKeAdr(k.exJp), contoh_id: k.exId })),
  soal: bank.map((q) => ({
    id: q.id, paket: q.pkt, tipe: q.type, teks: rubyKeAdr(q.q), gambar: q.svg ?? null,
    opsi: q.type === "TF" ? ["○", "×"] : q.opts.map((o) => o.replace(/^[A-D]\.\s*/, "")),
    kunci: q.ans, penjelasan: q.exp,
  })),
};
const sisa = JSON.stringify(out).match(/<\/?r[a-z]*>/g);
if (sisa) throw new Error("tag ruby tersisa: " + sisa.length);
writeFileSync(join(here, "mentah.json"), JSON.stringify(out, null, 1));
console.log(out.istilah.length, "istilah,", out.soal.length, "soal");
