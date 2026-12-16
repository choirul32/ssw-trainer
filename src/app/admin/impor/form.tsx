"use client";

import { useActionState } from "react";
import { btnPrimary, btnSecondary, ErrorNote, inputCls, Spinner } from "@/components/ui";
import { imporSoal } from "./actions";

export function FormImpor() {
  const [s, action, pending] = useActionState(imporSoal, null);
  return (
    <form action={action} className="flex flex-col gap-gutter-md">
      <input name="sektor" aria-label="Sektor" placeholder="Sektor (mis. Pertanian)" required className={inputCls} />
      <input name="paket" aria-label="Judul paket" placeholder="Judul paket" required className={inputCls} />
      <label className="flex flex-col gap-gutter-xs font-label text-label-md">
        File (.json atau .csv)
        <input name="file" type="file" accept=".json,.csv,.txt" className={inputCls} />
      </label>
      <textarea name="teks" rows={6} aria-label="Isi JSON atau CSV" placeholder="…atau tempel isi JSON/CSV di sini" className={`${inputCls} py-gutter-md font-mono`} />
      {s && !s.ok && <ErrorNote>{s.pesan}</ErrorNote>}
      {s?.ok && <p role="status" className="text-body-md">{s.pesan}</p>}
      {s?.galat.length ? <ul className="list-disc pl-5 text-body-md">{s.galat.map((g) => <li key={g}>{g}</li>)}</ul> : null}
      <button name="mode" value="periksa" disabled={pending} className={btnSecondary}>{pending && <Spinner />}Periksa</button>
      <button name="mode" value="impor" disabled={pending} className={btnPrimary}>{pending && <Spinner />}{pending ? "Memproses…" : "Impor sebagai draft"}</button>
    </form>
  );
}
