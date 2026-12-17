// Parser impor soal (X.02): JSON atau CSV -> daftar soal tervalidasi. Tanpa dependensi.
// kunci di file: nomor 1-based (1..n) atau huruf A..; di database 0-based.
export type SoalImpor = {
  teks: string;
  opsi: string[];
  kunci: number;
  penjelasan?: string;
  terjemahan?: { teks: string; opsi?: string[] };
};
export type HasilParse = { soal: SoalImpor[]; galat: string[] };

const MAKS = 500;

function kunciKeIndeks(v: unknown, n: number): number {
  const s = String(v ?? "").trim().toUpperCase();
  const idx = /^[A-Z]$/.test(s) ? s.charCodeAt(0) - 65 : Number(s) - 1;
  return Number.isInteger(idx) && idx >= 0 && idx < n ? idx : -1;
}

export function parseCsv(teks: string): string[][] {
  const baris: string[][] = [];
  let sel = "", row: string[] = [], q = false;
  const t = teks.replace(/^\uFEFF/, "");
  // Pemisah ditentukan dari baris header saja; karakter lain di isi sel tidak memecah kolom.
  const head = t.split(/\r?\n/, 1)[0];
  const sep = [",", ";", "\t"].reduce((a, b) => (head.split(b).length > head.split(a).length ? b : a));
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"' && t[i + 1] === '"') { sel += '"'; i++; }
      else if (c === '"') q = false;
      else sel += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(sel); sel = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      row.push(sel); sel = "";
      if (row.some((x) => x.trim())) baris.push(row);
      row = [];
    } else sel += c;
  }
  row.push(sel);
  if (row.some((x) => x.trim())) baris.push(row);
  return baris;
}

// Kolom CSV (baris pertama = header): teks, opsi1..opsi6, kunci, penjelasan, terjemahan_teks, terjemahan_opsi1..6
function dariCsv(isi: string): unknown[] {
  const [head, ...rows] = parseCsv(isi);
  if (!head) return [];
  const h = head.map((x) => x.trim().toLowerCase());
  const at = (r: string[], nama: string) => r[h.indexOf(nama)]?.trim() ?? "";
  const kumpul = (r: string[], pre: string) =>
    [1, 2, 3, 4, 5, 6].map((i) => at(r, `${pre}${i}`)).filter(Boolean);
  return rows.map((r) => ({
    teks: at(r, "teks"),
    opsi: kumpul(r, "opsi"),
    kunci: at(r, "kunci"),
    penjelasan: at(r, "penjelasan"),
    terjemahan: at(r, "terjemahan_teks") ? { teks: at(r, "terjemahan_teks"), opsi: kumpul(r, "terjemahan_opsi") } : undefined,
  }));
}

export function parseImpor(isi: string): HasilParse {
  const galat: string[] = [];
  let mentah: unknown[];
  const t = isi.trim();
  if (!t) return { soal: [], galat: ["File kosong."] };
  try {
    if (t.startsWith("[") || t.startsWith("{")) {
      const j = JSON.parse(t);
      mentah = Array.isArray(j) ? j : Array.isArray(j?.soal) ? j.soal : [];
    } else mentah = dariCsv(t);
  } catch {
    return { soal: [], galat: ["JSON tidak valid."] };
  }
  if (mentah.length === 0) return { soal: [], galat: ["Tidak ada soal ditemukan."] };
  if (mentah.length > MAKS) return { soal: [], galat: [`Maksimal ${MAKS} soal per impor.`] };

  const soal: SoalImpor[] = [];
  mentah.forEach((m, i) => {
    const r = (m ?? {}) as Record<string, unknown>;
    const teks = String(r.teks ?? "").trim();
    const opsi = Array.isArray(r.opsi) ? r.opsi.map((o) => String(o).trim()).filter(Boolean) : [];
    const kunci = kunciKeIndeks(r.kunci, opsi.length);
    if (!teks) galat.push(`Soal ${i + 1}: teks kosong.`);
    else if (opsi.length < 2) galat.push(`Soal ${i + 1}: minimal 2 pilihan.`);
    else if (kunci < 0) galat.push(`Soal ${i + 1}: kunci tidak cocok dengan pilihan.`);
    else {
      const tr = r.terjemahan as { teks?: unknown; opsi?: unknown } | undefined;
      const trOpsi = Array.isArray(tr?.opsi) ? tr.opsi.map((o) => String(o).trim()).filter(Boolean) : undefined;
      if (trOpsi && trOpsi.length && trOpsi.length !== opsi.length) {
        galat.push(`Soal ${i + 1}: jumlah pilihan terjemahan beda dengan pilihan asli.`);
        return;
      }
      soal.push({
        teks, opsi, kunci,
        penjelasan: String(r.penjelasan ?? "").trim() || undefined,
        terjemahan: tr?.teks ? { teks: String(tr.teks).trim(), opsi: trOpsi?.length ? trOpsi : undefined } : undefined,
      });
    }
  });
  return { soal, galat };
}
