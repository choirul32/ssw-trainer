"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/app", label: "Hari ini", icon: "today" },
  { href: "/app/paket", label: "Paket", icon: "menu_book" },
  { href: "/app/progres", label: "Progres", icon: "bar_chart" },
  { href: "/app/akun", label: "Akun", icon: "person" },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-20 border-t-2 pb-[env(safe-area-inset-bottom)] border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
      <div className="mx-auto grid max-w-md grid-cols-4">
        {TABS.map((t) => {
          const on = t.href === path;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={on ? "page" : undefined}
              className={`flex min-h-touch-min flex-col items-center justify-center gap-gutter-xs py-gutter-sm ${on ? "text-light-primary dark:text-dark-primary" : "text-light-on-surface-variant dark:text-dark-on-surface-variant"}`}
            >
              <span className={`inline-flex items-center justify-center rounded-md px-gutter-md py-gutter-xs ${on ? "bg-light-primary-container dark:bg-dark-primary-container" : ""}`}>
                <Icon name={t.icon} className="text-[24px]" />
              </span>
              <span className="font-label text-label-sm">{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
