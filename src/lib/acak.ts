// Urutan acak yang tetap untuk benih yang sama (id attempt), jadi sesi yang dilanjutkan tidak berubah urutan.
function acakDari(teks: string) {
  let h = 2166136261;
  for (let i = 0; i < teks.length; i++) h = Math.imul(h ^ teks.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

const acak = <T,>(daftar: T[], kunci: (x: T) => string) =>
  daftar.map((x) => ({ x, k: acakDari(kunci(x)) })).sort((a, b) => a.k - b.k).map(({ x }) => x);

// Soal yang sudah dijawab selalu di depan: sesi lama (dijawab sebelum urutan diacak) tetap bisa dilanjutkan.
export function urutkanSoal<T extends { id: string }>(soal: T[], benih: string, dijawab: string[] = []): T[] {
  const urut = acak(soal, (s) => `${benih}:${s.id}`);
  return [...urut.filter((s) => dijawab.includes(s.id)), ...urut.filter((s) => !dijawab.includes(s.id))];
}

// Opsi ○/× dan opsi yang menunjuk opsi lain ("上記すべて", "AとB", "①と②") harus tetap di tempatnya.
const TETAP = [
  /^[○〇◯×✕✖]$/,
  /上記|上の|以上の|以上(?:すべて|全)/,
  /^(?:すべて|全て|全部|どれも|いずれも|どちらも|両方)/,
  /(?:^|[^A-Za-zＡ-Ｚａ-ｚ])[A-FＡ-Ｆ](?:と|、|,|・|およ|及)/,
  /^[ア-カ](?:と|、|・)/,
  /[①-⑨]/,
];

// Urutan tampil berisi indeks opsi asli; nomor asli itulah yang dikirim ke server.
export function urutanOpsi(opsi: string[], benih: string): number[] {
  const asli = opsi.map((_, n) => n);
  const polos = opsi.map((o) => o.replace(/\[[^\]]*\]/g, "").trim());
  return polos.some((o) => TETAP.some((r) => r.test(o))) ? asli : acak(asli, (n) => `${benih}:${n}`);
}
