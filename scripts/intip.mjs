// Intip file JSON besar tanpa membacanya utuh.
//   node scripts/intip.mjs <file.json>                  ringkasan struktur
//   node scripts/intip.mjs <file.json> <kata> [--max N]  cari objek (default 3 hasil) terdalam yang memuat <kata>
//     (nilai string/angka mengandung kata, case-insensitive, atau key "id" sama persis)
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const mi = args.indexOf("--max");
const max = mi >= 0 ? Number(args.splice(mi, 2)[1]) || 3 : 3;
const [file, kata] = args;
if (!file) { console.log("Pemakaian: node scripts/intip.mjs <file.json> [kata] [--max N]"); process.exit(1); }
const data = JSON.parse(readFileSync(file, "utf8").replace(/^﻿/, ""));
const tipe = (v) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v);
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

if (kata === undefined) {
  const ringkas = (v, p) => {
    const nama = p || "(root)";
    if (Array.isArray(v)) {
      const k = isObj(v[0]) ? ` item[0] key: ${Object.keys(v[0]).join(", ")}` : v.length ? ` item[0]: ${tipe(v[0])}` : "";
      console.log(`${nama}: array[${v.length}]${k}`);
    } else if (isObj(v)) {
      console.log(`${nama}: object, key: ${Object.keys(v).join(", ")}`);
      if (!p) for (const [k, x] of Object.entries(v)) if (x && typeof x === "object") ringkas(x, k);
    } else console.log(`${nama}: ${tipe(v)}`);
  };
  ringkas(data, "");
} else {
  const q = kata.toLowerCase();
  const hasil = [];
  const cocok = (o) => Object.entries(o).some(([k, v]) =>
    (k === "id" && String(v) === kata) || ((typeof v === "string" || typeof v === "number") && String(v).toLowerCase().includes(q)));
  const cari = (v, p) => {
    if (!v || typeof v !== "object") return;
    const n = hasil.length;
    for (const [k, x] of Object.entries(v)) cari(x, Array.isArray(v) ? `${p}[${k}]` : `${p}.${k}`);
    if (isObj(v) && hasil.length === n && cocok(v)) hasil.push([p || "$", v]);
  };
  cari(data, "");
  for (const [p, o] of hasil.slice(0, max)) console.log(`${p}\n${JSON.stringify(o, null, 1)}`);
  if (hasil.length > max) console.log(`${hasil.length - max} hasil lain disembunyikan`);
  if (!hasil.length) console.log("Tidak ada hasil.");
}
