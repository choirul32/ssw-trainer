"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { Spinner } from "@/components/ui";
import { useLambat } from "@/components/pending";

// Tombol kirim untuk <form action={serverAction}>: nonaktif + pemutar + teks kata kerja selama server memproses.
export function SubmitButton({ className, children, pendingLabel = "Memproses…" }: { className: string; children: ReactNode; pendingLabel?: string }) {
  const { pending } = useFormStatus();
  const lambat = useLambat(pending);
  return (
    <button disabled={pending} aria-busy={pending} className={className}>
      {pending ? (
        <>
          <Spinner />
          {lambat ? "Koneksi lambat…" : pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
