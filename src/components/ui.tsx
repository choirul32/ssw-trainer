import type { ReactNode } from "react";

export const Icon = ({ name, className = "" }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className}`} aria-hidden="true">{name}</span>
);

// Tombol utama: lip bawah 4px (design system "Elevation & Depth").
export const btnPrimary =
  "w-full min-h-touch-min px-gutter-lg py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary border-2 border-b-4 border-light-primary-shade dark:border-dark-primary-shade text-light-on-primary dark:text-dark-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm transition-all duration-150 hover:opacity-95 active:border-b-2 active:translate-y-[2px] disabled:opacity-60";

export const btnSecondary =
  "w-full min-h-touch-min px-gutter-lg py-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-2 border-b-4 border-light-outline-variant dark:border-dark-outline-variant border-b-light-outline-shade dark:border-b-dark-outline-shade text-light-on-surface dark:text-dark-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm transition-all duration-150 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low active:border-b-2 active:translate-y-[2px] disabled:opacity-60";

export const card =
  "bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-2 border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg";

export const inputCls =
  "w-full min-h-touch-min px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-2 border-light-outline-variant dark:border-dark-outline-variant text-body-lg font-body focus:border-light-primary dark:focus:border-dark-primary outline-none";

export function Screen({ children, nav = false }: { children: ReactNode; nav?: boolean }) {
  return (
    <div className={`mx-auto flex min-h-screen w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg ${nav ? "pb-24" : ""}`}>
      {children}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="flex items-center gap-gutter-sm rounded-md border-2 border-light-error bg-light-error-container p-gutter-md text-body-md text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container">
      <Icon name="error" className="text-[18px]" />
      {children}
    </p>
  );
}
