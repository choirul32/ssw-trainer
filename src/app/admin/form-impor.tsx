"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { HasilImpor, labelCls } from "@/components/hasil-impor";
import { btnPrimary, btnSecondary, card, ErrorNote, inputCls, Spinner } from "@/components/ui";
import { useAksi } from "./form-aksi";
import type { Aksi } from "./hasil";

// Dipakai impor soal dan impor istilah. `children` = isian tambahan, `lanjut` = tautan setelah berhasil.
export function FormImpor({ aksi, children, lanjut }: { aksi: Aksi; children?: ReactNode; lanjut?: { href: string; label: string } }) {
  const { hasil, pending, onSubmit } = useAksi(aksi);
  return (
    <form onSubmit={onSubmit} className={`${card} flex flex-col gap-gutter-md`}>
      {children}
      <label className={labelCls}>File (.json atau .csv)
        <input name="file" type="file" accept=".json,.csv,.txt" className={`${inputCls} py-gutter-sm text-body-md`} />
      </label>
      <label className={labelCls}>Atau tempel isi JSON/CSV (diabaikan bila ada file)
        <textarea name="teks" rows={6} className={`${inputCls} py-gutter-md font-mono text-body-md`} />
      </label>
      {hasil && !hasil.ok && <ErrorNote>{hasil.pesan}</ErrorNote>}
      {hasil?.ok && <HasilImpor pesan={hasil.pesan} />}
      {hasil?.galat?.length ? <ul className="list-disc break-words pl-5 text-body-md">{hasil.galat.map((g) => <li key={g}>{g}</li>)}</ul> : null}
      <div className="grid grid-cols-2 gap-gutter-md">
        <button name="mode" value="periksa" disabled={pending} className={btnSecondary}>Periksa</button>
        <button name="mode" value="impor" disabled={pending} aria-busy={pending} className={btnPrimary}>{pending ? <><Spinner />Memproses…</> : "Impor"}</button>
      </div>
      {hasil?.tersimpan && lanjut && (
        <Link href={lanjut.href} className="inline-flex min-h-touch-min items-center self-center font-label text-label-md text-light-primary dark:text-dark-primary">{lanjut.label}</Link>
      )}
    </form>
  );
}
