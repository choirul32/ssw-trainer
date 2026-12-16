"use client";

import { useActionState } from "react";
import { btnPrimary, btnSecondary, card, ErrorNote, inputCls, Spinner } from "@/components/ui";
import { HasilImpor, labelCls } from "@/components/hasil-impor";
import { imporIstilah } from "./actions";

export function FormIstilah() {
  const [s, action, pending] = useActionState(imporIstilah, null);
  return (
    <form action={action} className={`${card} flex flex-col gap-gutter-md`}>
      <label className={labelCls}>File (.json atau .csv)
        <input name="file" type="file" accept=".json,.csv,.txt" className={`${inputCls} py-gutter-sm text-body-md`} />
      </label>
      <label className={labelCls}>…atau tempel isi JSON/CSV
        <textarea name="teks" rows={6} className={`${inputCls} py-gutter-md font-mono text-body-md`} />
      </label>
      {s && !s.ok && <ErrorNote>{s.pesan}</ErrorNote>}
      {s?.ok && <HasilImpor pesan={s.pesan} />}
      {s?.galat.length ? <ul className="list-disc pl-5 text-body-md">{s.galat.map((g) => <li key={g}>{g}</li>)}</ul> : null}
      <div className="grid grid-cols-2 gap-gutter-md">
        <button name="mode" value="periksa" disabled={pending} className={btnSecondary}>{pending && <Spinner />}Periksa</button>
        <button name="mode" value="impor" disabled={pending} className={btnPrimary}>{pending && <Spinner />}{pending ? "Memproses…" : "Impor"}</button>
      </div>
    </form>
  );
}
