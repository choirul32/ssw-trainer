"use client";

import { startTransition, useActionState, useCallback, useState, type FormEvent, type ReactNode } from "react";
import { HasilImpor } from "@/components/hasil-impor";
import { Lembar } from "@/components/sesi";
import { btnSecondary, ErrorNote, Spinner } from "@/components/ui";
import type { Aksi, Hasil } from "./hasil";

// Lewat onSubmit, bukan <form action>: React mengosongkan isian setelah action selesai, juga saat gagal.
export function useAksi(aksi: Aksi) {
  const [hasil, kirim, pending] = useActionState<Hasil, FormData>(async (s, form) => {
    try { return await aksi(s, form); }
    catch { return { ok: false, pesan: "Koneksi bermasalah. Coba lagi." }; }
  }, null);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => kirim(form));
  };
  return { hasil, pending, onSubmit };
}

// Form satu tombol. Gagal selalu tampil; pesan berhasil hanya bila diminta (biasanya layar sudah berubah sendiri).
export function FormAksi({ aksi, nilai = {}, tombol, menunggu = "Menyimpan…", tombolCls = btnSecondary, tampilOk = false, children }: {
  aksi: Aksi;
  nilai?: Record<string, string | string[]>;
  tombol: ReactNode;
  menunggu?: string;
  tombolCls?: string;
  tampilOk?: boolean;
  children?: ReactNode;
}) {
  const { hasil, pending, onSubmit } = useAksi(aksi);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-sm">
      {Object.entries(nilai).flatMap(([k, v]) => [v].flat().map((x) => <input key={k + x} type="hidden" name={k} value={x} />))}
      {children}
      {hasil && !hasil.ok && <ErrorNote>{hasil.pesan}</ErrorNote>}
      {tampilOk && hasil?.ok && !pending && <HasilImpor pesan={hasil.pesan} />}
      <button disabled={pending} aria-busy={pending} className={tombolCls}>{pending ? <><Spinner />{menunggu}</> : tombol}</button>
    </form>
  );
}

// Tombol yang meminta kepastian dulu lewat lembar bawah.
export function Konfirmasi({ label, judul, children }: { label: string; judul: string; children: ReactNode }) {
  const [buka, setBuka] = useState(false);
  const tutup = useCallback(() => setBuka(false), []);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setBuka(true)} className={btnSecondary}>{label}</button>
      <Lembar buka={buka} onTutup={tutup} judul={judul}>
        {children}
        <button type="button" onClick={tutup} className={btnSecondary}>Batal</button>
      </Lembar>
    </>
  );
}
