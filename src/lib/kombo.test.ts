import assert from "node:assert/strict";
import test from "node:test";
import { kalimatReaksi, KOMBO_AWAL, langkahKombo } from "./kombo.ts";

const jalan = (...j: boolean[]) => j.reduce(langkahKombo, KOMBO_AWAL);

test("kombo naik saat benar dan diulang saat salah", () => {
  assert.deepEqual(jalan(true, true, true), { benar: 3, salah: 0 });
  assert.deepEqual(jalan(true, true, false), { benar: 0, salah: 1 });
  assert.deepEqual(jalan(false, false, true), { benar: 1, salah: 0 });
});

test("urutan prioritas kalimat reaksi", () => {
  const r = (lama: boolean[], benar: boolean, dulu = false) => kalimatReaksi(jalan(...lama), jalan(...lama, benar), 0, dulu);
  assert.equal(r([true, true], true, true), "Dulu salah, sekarang benar.");
  assert.equal(r([true, true], true), "Tiga beruntun!");
  assert.equal(r([false], true), "Nah, kembali benar.");
  assert.equal(r([], true), "Benar!");
  assert.equal(r([], false, true), "Belum tepat.");
  assert.equal(r([false], false), "Yang ini memang sulit. Baca pelan-pelan.");
});
