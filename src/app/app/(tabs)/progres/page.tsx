import { card, Icon } from "@/components/ui";

export default function Progres() {
  return (
    <>
      <h1 className="font-headline text-headline-lg">Progres</h1>
      <section className={`${card} flex items-center gap-gutter-md`}>
        <Icon name="bar_chart" className="text-[24px] text-light-primary dark:text-dark-primary" />
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Statistik belajar akan tampil di sini.</p>
      </section>
    </>
  );
}
