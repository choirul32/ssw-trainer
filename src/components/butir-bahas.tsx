import { LaporSoal } from "@/components/lapor-soal";
import type { Terjemahan } from "@/components/soal-view";
import { Chip, Icon, muted } from "@/components/ui";
import { Furigana, tanpaFurigana, TeksCampur } from "@/lib/furigana";

// Satu baris RPC attempt_review (hanya untuk attempt yang sudah selesai).
export type Bahas = { question_id: string; pilihan: number | null; benar: boolean; kunci: number; penjelasan: string | null };

const CHIP = { benar: ["ok", "Benar"], salah: ["bahaya", "Salah"], kosong: ["netral", "Kosong"] } as const;
const WARNA = {
  ok: "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container",
  salah: "border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container",
};

export const statusBahas = (b: Bahas) => (b.pilihan === null ? "kosong" : b.benar ? "benar" : "salah");

function Baris({ benar, label, teks }: { benar: boolean; label: string; teks: string }) {
  return (
    <p className={`flex items-center gap-gutter-sm rounded-md border-2 px-gutter-md py-gutter-sm text-body-md ${benar ? WARNA.ok : WARNA.salah}`}>
      <Icon name={benar ? "check_circle" : "cancel"} className="text-[20px]" />
      <span>{label}: <span lang="ja" className="font-jp leading-8"><Furigana text={teks} /></span></span>
    </p>
  );
}

// Satu soal lipat dengan jawaban, kunci, dan penjelasan. Dipakai hasil simulasi dan hasil latihan.
export function ButirBahas({ s, b, no, terjemahan }: { s: { id: string; teks_ja: string; opsi: string[] }; b: Bahas; no: number; terjemahan?: Terjemahan }) {
  const [tone, label] = CHIP[statusBahas(b)];
  return (
    <details className="group rounded-md border-2 border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-gutter-sm px-gutter-md [&::-webkit-details-marker]:hidden">
        <Chip tone={tone}>{label}</Chip>
        <span lang="ja" className="min-w-0 flex-1 truncate font-jp text-body-md"><b>問{no}</b> {tanpaFurigana(s.teks_ja)}</span>
        <Icon name="arrow_forward" className="rotate-90 text-[20px] transition-transform group-open:-rotate-90 motion-reduce:transition-none" />
      </summary>
      <div className="flex flex-col gap-gutter-sm px-gutter-md pb-gutter-md">
        <p lang="ja" className="font-jp font-medium text-[18px] leading-9"><Furigana text={s.teks_ja} /></p>
        {terjemahan && <p lang="id" className={`text-body-md ${muted}`}><TeksCampur text={terjemahan.teks} /></p>}
        {b.pilihan !== null && !b.benar && <Baris benar={false} label="Jawabanmu" teks={s.opsi[b.pilihan]} />}
        <Baris benar label={b.benar ? "Jawabanmu benar" : "Kunci"} teks={s.opsi[b.kunci]} />
        {b.penjelasan && <p className={`text-body-md ${muted}`}><TeksCampur text={b.penjelasan} /></p>}
        <LaporSoal questionId={s.id} />
      </div>
    </details>
  );
}
