import { Link } from "@tanstack/react-router";
import { Car, ChevronRight } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { formatDateShort, formatEuro } from "@/lib/format";

export default function RequestCard({ request }) {
  return (
    <Link
      to="/requests/$requestId"
      params={{ requestId: request.id }}
      className="tap flex items-center gap-3.5 rounded-3xl border border-white/[0.07] bg-white/[0.025] p-3.5"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gold/20 bg-gold/[0.07]">
        <Car className="h-5 w-5 text-gold" strokeWidth={1.6} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold text-white">
          {request.car_brand} {request.car_model}
          {request.manufacturing_year ? (
            <span className="ml-1.5 text-[11px] font-normal text-white/35">{request.manufacturing_year}</span>
          ) : null}
        </p>
        <p className="mt-0.5 truncate text-[11.5px] text-white/40">
          {request.service_name || "Услуга по запитване"}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <StatusBadge status={request.status} />
          <span className="text-[10.5px] text-white/30">{formatDateShort(request.created_date)}</span>
          {request.total_price ? (
            <span className="ml-auto text-[11px] font-medium text-gold">{formatEuro(request.total_price)}</span>
          ) : null}
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-white/25" />
    </Link>
  );
}