import assert from "node:assert/strict";
import test from "node:test";
import { jumlahKawanan, kabarSapi, suasanaWib, tahapSapi } from "./ternak.ts";

test("umur sapi dan kawanan", () => {
  assert.deepEqual([0, 1, 7, 8, 14, 15].map(tahapSapi), [0, 1, 7, 1, 7, 1]);
  assert.deepEqual([0, 7, 8, 14, 15].map(jumlahKawanan), [0, 0, 1, 1, 2]);
  assert.match(kabarSapi(0, 12), /Rekormu 12 hari/);
  assert.match(kabarSapi(0, 0), /Belajar hari ini/);
  assert.match(kabarSapi(6, 6), /1 hari lagi/);
});

test("suasana memakai jam WIB", () => {
  const s = (jamUtc: number) => suasanaWib(new Date(Date.UTC(2026, 0, 1, jamUtc)));
  assert.equal(s(23).sapa, "Selamat pagi");   // 06 WIB
  assert.deepEqual(s(5), { suasana: "pagi", sapa: "Selamat siang" });
  assert.equal(s(9).suasana, "sore");
  assert.equal(s(20).suasana, "malam");       // 03 WIB
});
