"use client";

import { btnSecondary, ErrorNote } from "@/components/ui";

// Pesan galat + tombol "Coba lagi" bila aksi yang gagal bisa diulang.
export function GagalNote({ error, onUlang }: { error: string | null; onUlang?: (() => void) | null }) {
  if (!error) return null;
  return (
    <div className="flex flex-col gap-gutter-sm">
      <ErrorNote>{error}</ErrorNote>
      {onUlang && <button type="button" onClick={onUlang} className={btnSecondary}>Coba lagi</button>}
    </div>
  );
}
