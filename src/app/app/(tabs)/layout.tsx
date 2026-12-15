import BottomNav from "@/components/bottom-nav";

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-gutter-lg px-page-margin pb-24 pt-gutter-lg">
        {children}
      </div>
      <BottomNav />
    </>
  );
}
