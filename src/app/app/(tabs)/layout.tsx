import BottomNav from "@/components/bottom-nav";

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin pb-[calc(96px+env(safe-area-inset-bottom))] pt-gutter-lg">
        {children}
      </main>
      <BottomNav />
    </>
  );
}
