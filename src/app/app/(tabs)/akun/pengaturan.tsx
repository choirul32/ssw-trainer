"use client";

import { useEffect, useState } from "react";
import { Saklar } from "./baris";

// Pengaturan tampilan tersimpan di perangkat (localStorage), diterapkan lewat kelas di <html>.
export default function Pengaturan() {
  const [gelap, setGelap] = useState(false);
  const [furigana, setFurigana] = useState(true);
  useEffect(() => {
    setGelap(document.documentElement.classList.contains("dark"));
    setFurigana(!document.documentElement.classList.contains("no-furigana"));
  }, []);
  const simpan = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };
  return (
    <>
      <Saklar judul="Furigana" ket="Hiragana kecil di atas kanji" on={furigana}
        onChange={(v) => { setFurigana(v); document.documentElement.classList.toggle("no-furigana", !v); simpan("ssw-furigana", v ? "on" : "off"); }} />
      <Saklar judul="Mode gelap" on={gelap}
        onChange={(v) => { setGelap(v); document.documentElement.classList.toggle("dark", v); simpan("ssw-theme", v ? "dark" : "light"); }} />
    </>
  );
}
