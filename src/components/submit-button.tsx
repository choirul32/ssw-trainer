"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { Spinner } from "@/components/ui";

// Tombol kirim untuk <form action={serverAction}>: nonaktif + pemutar selama server memproses.
export function SubmitButton({ className, children }: { className: string; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} aria-busy={pending} className={className}>
      {pending && <Spinner />}
      {children}
    </button>
  );
}
