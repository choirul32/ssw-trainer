import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCsv } from "./impor-soal.ts";

test("koma sebagai pemisah; titik koma di isi tidak memecah", () => {
  assert.deepEqual(parseCsv("a,b\nx;y,z"), [["a", "b"], ["x;y", "z"]]);
});
test("titik koma sebagai pemisah; koma di isi tidak memecah", () => {
  assert.deepEqual(parseCsv("a;b\nx,y;z"), [["a", "b"], ["x,y", "z"]]);
});
test("tab, BOM, CRLF, kutip ganda, baris kosong", () => {
  assert.deepEqual(parseCsv('\uFEFFa\tb\r\n"x""y"\t"p\nq"\r\n\r\n'), [["a", "b"], ['x"y', "p\nq"]]);
});
