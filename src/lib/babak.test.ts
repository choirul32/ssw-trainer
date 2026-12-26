import assert from "node:assert/strict";
import test from "node:test";
import { isiBabak, posisiBabak } from "./babak.ts";

const p = (kartu: number, soal: number, target_kartu = 20, target_soal = 10) => posisiBabak({ kartu, soal, target_kartu, target_soal });

test("target bawaan: 3 babak 7+4, 7+3, 6+3", () => {
  assert.deepEqual(p(0, 0), { ke: 1, dari: 3, kartu: 7, soal: 4, isi: 11, selesai: 0 });
  assert.deepEqual(p(7, 4), { ke: 2, dari: 3, kartu: 7, soal: 3, isi: 10, selesai: 0 });
  assert.deepEqual(p(14, 7), { ke: 3, dari: 3, kartu: 6, soal: 3, isi: 9, selesai: 0 });
  assert.equal(p(20, 10).ke, 4);
});

test("berhenti di tengah babak dan belajar di luar sesi", () => {
  assert.deepEqual(p(7, 1), { ke: 1, dari: 3, kartu: 0, soal: 3, isi: 11, selesai: 8 });
  assert.deepEqual(p(0, 10), { ke: 1, dari: 3, kartu: 7, soal: 0, isi: 11, selesai: 4 });
  assert.deepEqual(p(20, 0), { ke: 1, dari: 3, kartu: 0, soal: 4, isi: 11, selesai: 7 });
});

test("target lain: tiap babak berisi, dan urut sampai selesai", () => {
  for (const [tk, ts] of [[0, 5], [3, 0], [50, 0], [20, 50], [200, 200], [1, 199]]) {
    let [k, s, n] = [0, 0, 0];
    for (let q = p(k, s, tk, ts); q.ke <= q.dari; q = p(k, s, tk, ts)) {
      assert.ok(q.kartu + q.soal > 0 && q.kartu + q.soal <= 15);
      k += q.kartu; s += q.soal;
      assert.ok(++n <= q.dari);
    }
    assert.deepEqual([k, s], [tk, ts]);
  }
  assert.ok(p(0, 0, 0, 0).ke > 1);
});

test("isiBabak", () => {
  assert.equal(isiBabak({ kartu: 7, soal: 3 }), "7 kartu, lalu 3 soal");
  assert.equal(isiBabak({ kartu: 0, soal: 3 }), "3 soal");
});
