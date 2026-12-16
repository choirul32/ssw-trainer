"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";

// TTS Jepang lewat Web Speech API (suara bawaan HP, tanpa server).
// Teks ADR-01 `漢字[かんじ]` dibacakan dari furigananya supaya bacaannya tepat.
export const bacaan = (teks: string) => teks.replace(/[々〆ヶ一-鿿豈-﫿]+\[([^\]\[]+)\]/g, "$1");   // regex sama dengan lib/furigana

const PESAN_TANPA_SUARA =
  "HP ini belum punya suara bahasa Jepang. Pasang lewat Setelan > Bahasa > Output text-to-speech > unduh bahasa Jepang, lalu coba lagi.";

const isJa = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase().startsWith("ja");

export function TombolSuara({ teks, label }: { teks: string; label: string }) {
  const [pesan, setPesan] = useState<string | null>(null);

  const putar = () => {
    setPesan(null);
    const ss = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!ss || typeof SpeechSynthesisUtterance === "undefined") return setPesan("Browser ini tidak bisa membacakan teks.");
    const voices = ss.getVoices();
    const ja = voices.find(isJa);
    // Daftar suara bisa masih kosong saat pertama dimuat (Chrome Android): tetap coba dengan lang ja-JP.
    if (voices.length > 0 && !ja) return setPesan(PESAN_TANPA_SUARA);
    ss.cancel();
    const u = new SpeechSynthesisUtterance(bacaan(teks));
    u.lang = "ja-JP";
    u.rate = 0.9;
    if (ja) u.voice = ja;
    u.onerror = (e) => {
      if (e.error !== "interrupted" && e.error !== "canceled") setPesan(PESAN_TANPA_SUARA);
    };
    ss.speak(u);
  };

  return (
    <span className="inline-flex flex-col items-center">
      <button
        type="button"
        onClick={putar}
        aria-label={label}
        className="inline-flex min-h-touch-min min-w-touch-min items-center justify-center rounded-full text-light-primary hover:bg-light-surface-container-low dark:text-dark-primary dark:hover:bg-dark-surface-container-low"
      >
        <Icon name="volume_up" className="text-[22px]" />
      </button>
      {pesan && (
        <span role="status" className="max-w-xs text-center text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {pesan}
        </span>
      )}
    </span>
  );
}
