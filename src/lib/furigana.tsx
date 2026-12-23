import { Fragment } from "react";

// ADR-01: furigana disimpan sebagai `漢字[かんじ]`; dirender ke <ruby>. Teks lain tetap teks biasa (aman dari injeksi HTML).
const RUBY = /([\u3005\u3006\u30f6\u4e00-\u9fff\uf900-\ufaff]+)\[([^\]\[]+)\]/g;

// Teks tanpa furigana, untuk cuplikan satu baris.
export const tanpaFurigana = (text: string) => text.replace(RUBY, "$1");

export function Furigana({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(RUBY)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <ruby key={m.index}>
        {m[1]}
        <rp>(</rp>
        <rt>{m[2]}</rt>
        <rp>)</rp>
      </ruby>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return (
    <>
      {out.map((n, i) => (
        <Fragment key={i}>{n}</Fragment>
      ))}
    </>
  );
}

// Teks Indonesia yang memuat potongan Jepang (penjelasan, terjemahan): potongan itu diberi lang="ja"
// supaya kanjinya tampil bentuk Jepang, bukan Cina, dan dibaca benar oleh pembaca layar.
const JEPANG = /((?:[、-ヿ一-鿿豈-﫿]|\[[ぁ-ヿ]+\])+)/;

export function TeksCampur({ text }: { text: string }) {
  return (
    <>
      {text.split(JEPANG).map((t, i) =>
        i % 2 ? <span key={i} lang="ja" className="font-jp"><Furigana text={t} /></span> : <Fragment key={i}>{t}</Fragment>,
      )}
    </>
  );
}
