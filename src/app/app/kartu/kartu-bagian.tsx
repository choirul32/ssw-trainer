import Link from "next/link";
import { TombolSuara } from "@/components/suara";
import { Furigana } from "@/lib/furigana";
import type { Arah, Kartu, Sektor } from "./actions";

type Props = { balik: boolean; arah: Arah; sektor: string | null; daftarSektor: Sektor[] };

export const redup = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
export const shell = "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg";
const chip = "inline-flex min-h-touch-min items-center rounded-full border-2 px-gutter-md font-label text-label-md";
const chipAktif = "border-light-primary bg-light-primary text-light-on-primary dark:border-dark-primary dark:bg-dark-primary dark:text-dark-on-primary";
const chipBiasa = "border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest";

const ARAH: { id: Arah; label: string }[] = [
  { id: "kanji_arti", label: "Kanji → arti" },
  { id: "arti_kanji", label: "Arti → kanji" },
  { id: "kanji_furigana", label: "Kanji → furigana" },
];

export const href = (sektor: string | null, balik: boolean, arah: Arah = "kanji_arti") => {
  const q = new URLSearchParams();
  if (sektor) q.set("sektor", sektor);
  if (balik) q.set("mode", "balik");
  else if (arah !== "kanji_arti") q.set("arah", arah);
  const s = q.toString();
  return s ? `/app/kartu?${s}` : "/app/kartu";
};

// Pilihan mode + sektor lewat URL (server memuat ulang kartu yang sesuai).
export function Pilihan({ balik, arah, sektor, daftarSektor }: Props) {
  return (
    <nav aria-label="Pilihan kartu" className="flex flex-col gap-gutter-sm">
      <div className="flex gap-gutter-sm" role="group" aria-label="Mode">
        <Link href={href(sektor, false, arah)} aria-current={!balik ? "true" : undefined} className={`${chip} ${!balik ? chipAktif : chipBiasa}`}>Pilihan ganda</Link>
        <Link href={href(sektor, true)} aria-current={balik ? "true" : undefined} className={`${chip} ${balik ? chipAktif : chipBiasa}`}>Kartu balik</Link>
      </div>
      {!balik && (
        <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Arah">
          {ARAH.map((a) => (
            <Link key={a.id} href={href(sektor, false, a.id)} aria-current={arah === a.id ? "true" : undefined} className={`${chip} ${arah === a.id ? chipAktif : chipBiasa}`}>{a.label}</Link>
          ))}
        </div>
      )}
      {daftarSektor.length > 0 && (
        <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Sektor">
          <Link href={href(null, balik, arah)} aria-current={!sektor ? "true" : undefined} className={`${chip} ${!sektor ? chipAktif : chipBiasa}`}>Semua</Link>
          {daftarSektor.map((s) => (
            <Link key={s.id} href={href(s.id, balik, arah)} aria-current={sektor === s.id ? "true" : undefined} className={`${chip} ${sektor === s.id ? chipAktif : chipBiasa}`}>
              <span lang="ja" className="font-jp">{s.nama}</span>
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}

export function Contoh({ ja, id }: { ja: string | null; id: string | null }) {
  if (!ja && !id) return null;
  return (
    <div className="flex flex-col gap-gutter-xs border-t-2 border-light-outline-variant pt-gutter-sm text-left dark:border-dark-outline-variant">
      <span className={`font-label text-label-sm ${redup}`}>Contoh kalimat</span>
      {ja && (
        <div className="flex items-start justify-between gap-gutter-sm">
          <p lang="ja" className="font-jp text-body-lg leading-loose"><Furigana text={ja} /></p>
          <TombolSuara teks={ja} label="Dengarkan contoh kalimat" />
        </div>
      )}
      {id && <p lang="id" className={`text-body-md ${redup}`}>{id}</p>}
    </div>
  );
}

// samarkan: arah kanji->furigana, bacaan adalah jawaban, jadi disembunyikan sampai dijawab.
export function Istilah({ k, samarkan = false }: { k: Kartu; samarkan?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-gutter-xs text-center">
      {k.baru && <span className={`font-label text-label-sm ${redup}`}>Kartu baru</span>}
      {k.tanya ? <p lang="id" className="font-headline text-headline-lg">{k.tanya}</p> : <p lang="ja" className="font-jp text-jp-question">
        {k.furigana && !samarkan ? <ruby>{k.kanji}<rp>(</rp><rt>{k.furigana}</rt><rp>)</rp></ruby> : k.kanji}
      </p>}
      {!k.tanya && !samarkan && <TombolSuara teks={k.furigana || k.kanji} label="Dengarkan istilah" />}
    </div>
  );
}

