import { card, Chip, Icon, muted } from "@/components/ui";
import { Furigana } from "@/lib/furigana";
import { LaporSoal } from "@/components/lapor-soal";
import type { Terjemahan } from "../../latihan/[id]/soal-view";
import type { Bahas } from "../actions";

type Soal = { id: string; teks_ja: string; opsi: string[] };

const huruf = (n: number) => String.fromCharCode(65 + n);

// Pembahasan setelah simulasi selesai: per soal jawaban sendiri, kunci, dan catatan (dari RPC attempt_review).
export default function Pembahasan({ soal, bahas, terjemahan }: { soal: Soal[]; bahas: Bahas[]; terjemahan: Record<string, Terjemahan> }) {
  const per = new Map(bahas.map((b) => [b.question_id, b]));
  return (
    <section aria-label="Pembahasan" className="flex flex-col gap-gutter-sm">
      <h2 className="font-title text-title-md">Pembahasan</h2>
      {soal.map((s, i) => {
        const b = per.get(s.id);
        if (!b) return null;
        const status = b.pilihan === null ? <Chip>Tidak dijawab</Chip> : b.benar ? <Chip tone="ok">Benar</Chip> : <Chip tone="bahaya">Salah</Chip>;
        const t = terjemahan[s.id];
        return (
          <details key={s.id} className={`${card} group !p-0`}>
            <summary className="flex min-h-touch-min cursor-pointer list-none items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-md">
              <span className="font-label text-label-md tabular-nums">Soal {i + 1}</span>
              <span className="inline-flex items-center gap-gutter-sm">
                {status}
                <Icon name="arrow_forward" className="rotate-90 text-[20px] transition-transform group-open:-rotate-90 motion-reduce:transition-none" />
              </span>
            </summary>
            <div className="flex flex-col gap-gutter-md border-t-2 border-light-outline-variant px-gutter-lg py-gutter-md dark:border-dark-outline-variant">
              <p lang="ja" className="font-jp text-body-md leading-loose"><Furigana text={s.teks_ja} /></p>
              {t && <p lang="id" className={`text-body-md ${muted}`}>{t.teks}</p>}
              <ul className="flex flex-col gap-gutter-xs">
                {s.opsi.map((o, n) => {
                  const kunci = n === b.kunci;
                  const salah = n === b.pilihan && !b.benar;
                  const warna = kunci
                    ? "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container"
                    : salah
                      ? "border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container"
                      : "border-light-outline-variant dark:border-dark-outline-variant";
                  return (
                    <li key={n} className={`flex items-center justify-between gap-gutter-sm rounded-md border-2 px-gutter-md py-gutter-sm text-body-md ${warna}`}>
                      <span lang="ja" className="font-jp">{huruf(n)}. <Furigana text={o} /></span>
                      {kunci && <span className="inline-flex shrink-0 items-center gap-gutter-xs font-label text-label-sm"><Icon name="check_circle" className="text-[18px]" /> Kunci</span>}
                      {salah && <span className="inline-flex shrink-0 items-center gap-gutter-xs font-label text-label-sm"><Icon name="cancel" className="text-[18px]" /> Jawabanmu</span>}
                    </li>
                  );
                })}
              </ul>
              {b.penjelasan && (
                <p className={`flex gap-gutter-xs text-body-md ${muted}`}>
                  <Icon name="info" className="mt-0.5 shrink-0 text-[18px] text-light-primary dark:text-dark-primary" /> <span>{b.penjelasan}</span>
                </p>
              )}
              <LaporSoal questionId={s.id} />
            </div>
          </details>
        );
      })}
    </section>
  );
}
