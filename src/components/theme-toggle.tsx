"use client";

import { Icon } from "@/components/ui";

export default function ThemeToggle() {
  function ganti() {
    const gelap = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("ssw-theme", gelap ? "dark" : "light");
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={ganti}
      aria-label="Ubah mode tampilan"
      className="inline-flex min-h-touch-min min-w-touch-min items-center justify-center rounded-md border-2 border-b-4 border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest text-light-on-surface-variant transition-all duration-150 hover:bg-light-surface-container-low active:translate-y-[2px] active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-low dark:focus-visible:outline-dark-primary"
    >
      <Icon name="contrast" className="text-[20px]" />
    </button>
  );
}
