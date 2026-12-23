"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { btnPrimary, btnSecondary, card, ErrorNote, inputCls, Icon, muted, Spinner, Tunas } from "@/components/ui";
import { waAdmin } from "@/lib/harga";
import { login } from "./actions";

export function LoginForm({ sesiBerakhir }: { sesiBerakhir: boolean }) {
  const [error, action, pending] = useActionState(login, null);
  // Terkontrol: React mengosongkan form setelah action, username tidak perlu diketik ulang saat password salah.
  const [id, setId] = useState("");
  const wa = waAdmin("Halo admin, saya mau tanya soal akun SSW Trainer.");
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-gutter-xl px-page-margin py-gutter-xl">
      <header className="flex flex-col items-center gap-gutter-sm text-center">
        <span className="flex size-16 items-center justify-center rounded-xl bg-light-primary-container dark:bg-dark-primary-container">
          <Tunas goyang={false} className="text-[44px]" />
        </span>
        <h1 className="font-headline text-headline-lg">Masuk</h1>
        <p className={`text-body-md ${muted}`}>Pakai username dan password dari admin.</p>
      </header>

      <form action={action} className="flex flex-col gap-gutter-lg">
        {!error && sesiBerakhir && <ErrorNote>Sesi berakhir atau akun dipakai di perangkat lain. Silakan masuk lagi.</ErrorNote>}
        <label className="flex flex-col gap-gutter-xs font-label text-label-md">
          Username / No WA
          <input name="id" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} required className={inputCls} />
        </label>
        <label className="flex flex-col gap-gutter-xs font-label text-label-md">
          Password
          <input name="password" type="password" autoComplete="current-password" required className={inputCls} />
        </label>
        {error && !pending && (
          <div className="animate-getar">
            <ErrorNote>{error}</ErrorNote>
          </div>
        )}
        <button disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Icon name="login" className="text-[20px]" />} {pending ? "Masuk…" : "Masuk"}
        </button>
      </form>

      <section className={`${card} flex flex-col gap-gutter-sm text-center`}>
        <h2 className="font-title text-title-md">Belum punya akun?</h2>
        <Link href="/coba" className={btnSecondary}>Coba soal gratis</Link>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-touch-min items-center justify-center font-label text-label-md text-light-primary dark:text-dark-primary">
            Tanya admin lewat WhatsApp
          </a>
        )}
      </section>
    </main>
  );
}
