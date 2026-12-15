// Buat release/readiness.html dari checklist.md. Jalankan: node release/build-readiness.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const md = readFileSync(join(root, "checklist.md"), "utf8").split(/\r?\n/);
const today = new Date().toISOString().slice(0, 10);

const cats = [];
let cur = null;
for (const line of md) {
  const h = line.match(/^## (\S+) (.+)$/);
  if (h) { cur = { id: h[1], name: h[2].trim(), note: "", na: false, items: [] }; cats.push(cur); continue; }
  if (!cur) continue;
  if (/^N\/A/.test(line.trim())) { cur.note = line.trim(); cur.na = true; continue; }
  if (line.startsWith("|") && !/^\|\s*(ID|---)/.test(line)) {
    const c = line.split("|").slice(1, -1).map(s => s.trim());
    if (c.length >= 6) cur.items.push({ id: c[0], item: c[1], prio: c[2], status: c[3], ms: c[4], note: c[5] });
  }
}

const DATA = { title: "Release Readiness — SSW Trainer", sub: `Diperbarui ${today} · sumber: checklist.md`, cats };
const tpl = readFileSync(join(root, "release", "readiness.template.html"), "utf8");
const json = JSON.stringify(DATA).replace(/</g, "\\u003c");
writeFileSync(join(root, "release", "readiness.html"), tpl.replace("/*__DATA__*/null", json));
const live = cats.flatMap(c => c.items).filter(i => i.status !== "N/A");
console.log(`${cats.length} kategori, ${live.length} item hidup, ${live.filter(i => i.status === "DONE").length} DONE`);
