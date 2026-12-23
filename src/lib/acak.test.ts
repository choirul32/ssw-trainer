import { test } from "node:test";
import assert from "node:assert/strict";
import { urutanOpsi, urutkanSoal } from "./acak.ts";

const soal = Array.from({ length: 12 }, (_, i) => ({ id: `s${i}` }));
const id = (x: { id: string }[]) => x.map((s) => s.id);

test("urutan soal tetap untuk attempt yang sama, beda untuk attempt lain, tanpa soal hilang", () => {
  const a = id(urutkanSoal(soal, "a"));
  assert.deepEqual(id(urutkanSoal(soal, "a")), a);
  assert.notDeepEqual(id(urutkanSoal(soal, "b")), a);
  assert.deepEqual([...a].sort(), id(soal).sort());
});
test("dilanjutkan di tengah: urutan tidak berubah", () => {
  const a = id(urutkanSoal(soal, "a"));
  assert.deepEqual(id(urutkanSoal(soal, "a", a.slice(0, 5))), a);
});
test("sesi lama: soal yang sudah dijawab pindah ke depan", () => {
  const r = id(urutkanSoal(soal, "a", ["s0", "s1", "s2"]));
  assert.deepEqual(r.slice(0, 3).sort(), ["s0", "s1", "s2"]);
  assert.equal(new Set(r).size, 12);
});
test("opsi: kunci tersebar merata di semua posisi", () => {
  const posisi = [0, 0, 0, 0];
  for (let i = 0; i < 4000; i++) posisi[urutanOpsi(["牛", "豚", "鶏", "馬"], `x${i}`).indexOf(0)]++;
  for (const n of posisi) assert.ok(n > 850 && n < 1150, String(posisi));
});
test("opsi yang merujuk posisi dan ○/× tidak diacak", () => {
  for (const o of [["○", "×"], ["牛", "豚", "鶏", "上記[じょうき]すべて"], ["牛", "豚", "AとB"], ["牛", "豚", "鶏", "全[すべ]て正[ただ]しい"], ["①と②", "②と③", "①と③"]])
    for (let i = 0; i < 30; i++) assert.deepEqual(urutanOpsi(o, `x${i}`), o.map((_, n) => n));
});
test("angka 'N以上' tetap boleh diacak", () => {
  const o = ["30度以上", "20度以上", "10度以上", "5度以上"];
  assert.ok(Array.from({ length: 10 }, (_, i) => urutanOpsi(o, `x${i}`).join()).some((r) => r !== "0,1,2,3"));
});
