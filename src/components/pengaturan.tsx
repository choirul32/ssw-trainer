"use client";

import { useEffect, useState } from "react";

const muted = "text-light-on-surface-variant dark:text-dark-on-surface-variant";

function Saklar({ judul, ket, on, onChange }: { judul: string; ket: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex min-h-touch-min items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
      <div className="flex min-w-0 flex-col">
        <span className="font-title text-title-md">{judul}</span>
        <span className={`text-body-md ${muted}`}>{ket}</span>
      </div>
      <button
        type="button" role="switch" aria-checked={on} aria-label={judul} onClick={() => onChange(!on)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${on ? "bg-light-primary dark:bg-dark-primary" : "bg-light-surface-container-high dark:bg-dark-surface-container-high"}`}
      >
        <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all duration-150 ${on ? "left-7" : "left-1"}`} />
      </button>
    </div>
  );
}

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
    <section aria-labelledby="pengaturan" className="overflow-hidden rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
      <h2 id="pengaturan" className={`border-b-2 border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-sm font-label text-label-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low ${muted}`}>Tampilan</h2>
      <Saklar judul="Tampilkan furigana" ket="Hiragana kecil di atas kanji" on={furigana}
        onChange={(v) => { setFurigana(v); document.documentElement.classList.toggle("no-furigana", !v); simpan("ssw-furigana", v ? "on" : "off"); }} />
      <div className="border-t-2 border-light-outline-variant dark:border-dark-outline-variant" />
      <Saklar judul="Mode gelap" ket="Nyaman untuk belajar malam hari" on={gelap}
        onChange={(v) => { setGelap(v); document.documentElement.classList.toggle("dark", v); simpan("ssw-theme", v ? "dark" : "light"); }} />
    </section>
  );
}
