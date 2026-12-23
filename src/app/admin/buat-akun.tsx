"use client";

import { useCallback, useState } from "react";
import { HasilImpor, labelCls } from "@/components/hasil-impor";
import { Lembar } from "@/components/sesi";
import { btnPrimary, btnSecondary, ErrorNote, Icon, inputCls, Spinner } from "@/components/ui";
import { HARI_AKTIF } from "@/lib/harga";
import { buatAkun } from "./actions";
import { useAksi } from "./form-aksi";

function Isi({ onTutup, onLagi }: { onTutup: () => void; onLagi: () => void }) {
  const { hasil, pending, onSubmit } = useAksi(buatAkun);
  const jadi = !!hasil?.ok;
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md">
      <label className={labelCls}>Nama siswa
        <input name="nama" required readOnly={jadi} autoComplete="off" className={inputCls} />
      </label>
      <label className={labelCls}>Username / No WA untuk login
        <input name="username" required readOnly={jadi} minLength={3} autoCapitalize="none" spellCheck={false} autoComplete="off" className={inputCls} />
      </label>
      <label className={labelCls}>Password awal (min. 8)
        <input name="password" required readOnly={jadi} minLength={8} autoCapitalize="none" spellCheck={false} autoComplete="new-password" className={inputCls} />
      </label>
      <label className={labelCls}>No WA (opsional)
        <input name="no_wa" type="tel" inputMode="tel" readOnly={jadi} placeholder="62812…" autoComplete="off" className={inputCls} />
      </label>
      <label className={labelCls}>Masa aktif (hari, 0 = hanya paket gratis)
        <input name="hari" type="number" inputMode="numeric" required readOnly={jadi} min={0} max={3650} defaultValue={HARI_AKTIF} className={inputCls} />
      </label>
      {hasil && !hasil.ok && <ErrorNote>{hasil.pesan}</ErrorNote>}
      {hasil?.ok ? (
        <>
          <HasilImpor pesan={hasil.pesan} />
          <button type="button" onClick={onTutup} className={btnPrimary}>Selesai</button>
          <button type="button" onClick={onLagi} className={btnSecondary}>Buat akun lain</button>
        </>
      ) : (
        <button disabled={pending} aria-busy={pending} className={btnPrimary}>{pending ? <><Spinner />Membuat…</> : "Buat akun"}</button>
      )}
    </form>
  );
}

export function BuatAkun() {
  const [buka, setBuka] = useState(false);
  const [ke, setKe] = useState(0);
  const tutup = useCallback(() => setBuka(false), []);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setBuka(true)} className={btnPrimary}>
        <Icon name="person_add" className="text-[20px]" /> Buat akun siswa
      </button>
      <Lembar buka={buka} onTutup={tutup} judul="Akun baru">
        <Isi key={ke} onTutup={tutup} onLagi={() => setKe((n) => n + 1)} />
      </Lembar>
    </>
  );
}
