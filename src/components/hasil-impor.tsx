import { Icon } from "@/components/ui";

// Dipakai form impor soal dan impor istilah (admin).
export const labelCls = "flex flex-col gap-gutter-xs font-label text-label-sm";

export function HasilImpor({ pesan }: { pesan: string }) {
  return (
    <p role="status" className="flex items-center gap-gutter-sm rounded-md border-2 border-light-success bg-light-success-container p-gutter-md text-body-md text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container">
      <Icon name="check_circle" className="text-[18px]" />
      {pesan}
    </p>
  );
}
