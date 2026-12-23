"use client";

import { useActionState } from "react";
import { btnPrimary, Chip, ErrorNote, inputCls, Icon, muted, Spinner } from "@/components/ui";
import { gantiPassword } from "./actions";

export default function GantiPasswordPage() {
  const [error, action, pending] = useActionState(gantiPassword, null);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-gutter-xl px-page-margin py-gutter-xl">
      <header className="flex flex-col items-start gap-gutter-sm">
        <Chip tone="warn">Wajib diganti</Chip>
        <h1 className="font-headline text-headline-lg">Buat password sendiri</h1>
        <p className={`text-body-md ${muted}`}>Password dari admin hanya untuk masuk sekali. Setelah ini, pakai password barumu.</p>
      </header>
      <form action={action} className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <label htmlFor="password" className="font-label text-label-md">Password baru</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required aria-describedby="syarat" className={inputCls} />
          <p id="syarat" className={`font-label text-label-sm ${muted}`}>Minimal 8 karakter.</p>
        </div>
        <label className="flex flex-col gap-gutter-xs font-label text-label-md">
          Ulangi password baru
          <input name="ulang" type="password" autoComplete="new-password" minLength={8} required className={inputCls} />
        </label>
        {error && !pending && <ErrorNote>{error}</ErrorNote>}
        <button disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Icon name="lock" className="text-[20px]" />} {pending ? "Menyimpan…" : "Simpan dan mulai"}
        </button>
      </form>
    </main>
  );
}
