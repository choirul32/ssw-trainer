import { Icon, muted } from "@/components/ui";
import type { Hari } from "@/lib/harian";

// Tujuh hari terakhir: bulatan matahari = target tercapai. baru: hari ini muncul dengan animasi (akhir sesi).
export default function DeretHari({ hari, baru = false }: { hari: Hari[]; baru?: boolean }) {
  return (
    <ol aria-label="Tujuh hari terakhir" className="grid grid-cols-7 gap-gutter-xs">
      {hari.map((d, i) => {
        const kini = i === hari.length - 1;
        return (
          <li key={d.tgl} className="flex flex-col items-center gap-gutter-xs">
            <span
              role="img" aria-label={`${d.panjang}${kini ? " (hari ini)" : ""}: target ${d.ok ? "tercapai" : "belum tercapai"}`}
              className={`flex size-9 items-center justify-center rounded-full ${d.ok ? "bg-sun text-on-sun" : "bg-light-surface-container dark:bg-dark-surface-container"} ${kini ? "ring-2 ring-light-primary ring-offset-2 ring-offset-light-background dark:ring-dark-primary dark:ring-offset-dark-background" : ""} ${kini && baru && d.ok ? "animate-cap" : ""}`}
            >
              {d.ok && <Icon name="check" className="text-[20px]" />}
            </span>
            <span aria-hidden="true" className={`whitespace-nowrap font-label text-label-sm ${kini ? "" : muted}`}>{kini ? "Hari ini" : d.pendek}</span>
          </li>
        );
      })}
    </ol>
  );
}
