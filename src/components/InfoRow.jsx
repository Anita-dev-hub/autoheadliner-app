import { cn } from "@/lib/utils";

export default function InfoRow({ label, value, className }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-white/[0.06] py-3 last:border-0", className)}>
      <span className="text-[11px] uppercase tracking-[0.12em] text-white/35">{label}</span>
      <span className="max-w-[62%] text-right text-[12.5px] leading-relaxed text-white/85">{value || "—"}</span>
    </div>
  );
}