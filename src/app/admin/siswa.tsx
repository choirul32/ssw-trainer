"use client";

import { useCallback, useState } from "react";
import { labelCls } from "@/components/hasil-impor";
import { Lembar } from "@/components/sesi";
import { btnPrimary, btnSecondary, Chip, Icon, inputCls, muted } from "@/components/ui";
import { HARI_AKTIF } from "@/lib/harga";
import { nonaktifkan, resetPassword, resetPerangkat, tambahMasaAktif } from "./actions";
import { FormAksi } from "./form-aksi";

export type BarisSiswa = {
  id: string; nama: string; username: string; no_wa: string | null; login: boolean; ganti: number;
  aktif: boolean; status: string; tone: "ok" | "warn" | "bahaya" | "netral";
};

const inisial = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
const garis = "border-t-2 border-light-outline-variant pt-gutter-md dark:border-dark-outline-variant";

function Kelola({ s }: { s: BarisSiswa }) {
  const id = { id: s.id };
  return (
    <>
      <div className="flex flex-col gap-gutter-sm">
        <p className={`break-words text-body-md ${muted}`}>{s.username}{s.no_wa && s.no_wa !== s.username ? ` · WA ${s.no_wa}` : ""}</p>
        <div className="flex flex-wrap gap-gutter-xs">
          <Chip tone={s.tone}>{s.status}</Chip>
          <Chip>{s.login ? "Sedang login" : "Tidak login"}</Chip>
          {s.ganti > 0 && <Chip tone="warn">Ganti perangkat {s.ganti}× / 7 hari</Chip>}
        </div>
      </div>
      <div className={garis}>
        <FormAksi aksi={tambahMasaAktif} nilai={id} tombol="Tambah masa aktif" tombolCls={btnPrimary} tampilOk>
          <label className={labelCls}>Tambah berapa hari
            <input name="hari" type="number" inputMode="numeric" required min={1} max={3650} defaultValue={HARI_AKTIF} className={inputCls} />
          </label>
        </FormAksi>
      </div>
      <div className={`flex flex-col gap-gutter-md ${garis}`}>
        <FormAksi aksi={resetPassword} nilai={id} tombol="Ganti password" tampilOk>
          <label className={labelCls}>Password baru (min. 8)
            <input name="password" minLength={8} required autoCapitalize="none" spellCheck={false} autoComplete="new-password" className={inputCls} />
          </label>
        </FormAksi>
        <FormAksi aksi={resetPerangkat} nilai={id} tombol="Keluarkan dari perangkat" menunggu="Mengeluarkan…" tampilOk />
      </div>
      {s.aktif && (
        <details className={`group ${garis}`}>
          <summary className="flex min-h-touch-min cursor-pointer list-none items-center justify-between font-label text-label-md text-light-error dark:text-dark-error [&::-webkit-details-marker]:hidden">
            Nonaktifkan akun <Icon name="arrow_forward" className="rotate-90 text-[20px] group-open:-rotate-90" />
          </summary>
          <p className="pb-gutter-sm text-body-md">Sisa masa aktif {s.nama} hangus dan siswa langsung dikeluarkan.</p>
          <FormAksi aksi={nonaktifkan} nilai={id} tombol="Ya, nonaktifkan" menunggu="Menonaktifkan…" />
        </details>
      )}
    </>
  );
}

export function DaftarSiswa({ siswa }: { siswa: BarisSiswa[] }) {
  const [cari, setCari] = useState("");
  const [pilih, setPilih] = useState<string | null>(null);
  const tutup = useCallback(() => setPilih(null), []);
  const q = cari.trim().toLowerCase();
  const tampil = q ? siswa.filter((s) => `${s.nama} ${s.username} ${s.no_wa ?? ""}`.toLowerCase().includes(q)) : siswa;
  const dibuka = siswa.find((s) => s.id === pilih);

  return (
    <>
      {siswa.length > 5 && (
        <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari siswa" placeholder="Cari nama, username, No WA…" className={inputCls} />
      )}
      {tampil.length === 0 ? (
        <p role="status" className={`text-body-md ${muted}`}>{q ? `Tidak ada siswa yang cocok dengan “${cari.trim()}”.` : "Belum ada siswa."}</p>
      ) : (
        <ul className="flex flex-col divide-y-2 divide-light-outline-variant overflow-hidden rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest dark:divide-dark-outline-variant dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
          {tampil.map((s) => (
            <li key={s.id}>
              <button type="button" aria-haspopup="dialog" onClick={() => setPilih(s.id)}
                className="flex min-h-14 w-full items-center gap-gutter-md p-gutter-md text-left hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-light-primary dark:hover:bg-dark-surface-container-low dark:focus-visible:outline-dark-primary">
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-light-primary-container font-label text-label-md text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container">{inisial(s.nama)}</span>
                <span className="flex min-w-0 flex-1 flex-col items-start gap-gutter-xs">
                  <span className="max-w-full truncate font-title text-title-md">{s.nama}</span>
                  <span className="flex flex-wrap gap-gutter-xs">
                    <Chip tone={s.tone}>{s.status}</Chip>
                    {s.ganti > 0 && <Chip tone="warn">{s.ganti}× ganti HP</Chip>}
                  </span>
                </span>
                <Icon name="arrow_forward" className={`text-[20px] ${muted}`} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Lembar buka={!!dibuka} onTutup={tutup} judul={dibuka?.nama ?? ""}>
        {dibuka && <Kelola key={dibuka.id} s={dibuka} />}
        <button type="button" onClick={tutup} className={btnSecondary}>Tutup</button>
      </Lembar>
    </>
  );
}
