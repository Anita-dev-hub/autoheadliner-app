import BottomNav from "@/components/BottomNav";

export default function AppShell({ children }) {
  return (
    <div className="min-h-dvh bg-charcoal">
      <div className="relative mx-auto min-h-dvh w-full max-w-[440px] overflow-x-hidden bg-charcoal shadow-[0_0_120px_rgba(0,0,0,0.65)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(120%_100%_at_50%_0%,rgba(197,164,109,0.14),transparent_70%)]" />
        <main className="relative min-h-dvh pb-28">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}