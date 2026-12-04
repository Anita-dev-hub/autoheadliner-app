import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ClipboardList } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PullToRefresh from "@/components/PullToRefresh";
import LoadingIndicator from "@/components/LoadingIndicator";
import EmptyState from "@/components/EmptyState";
import RequestCard from "@/components/RequestCard";
import useAsync from "@/hooks/useAsync";
import { listAllRequests } from "@/lib/api";
import { STATUS_OPTIONS } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/requests")({
  component: ManageRequestsPage,
});

const FILTERS = [{ value: "all", label: "Всички" }, ...STATUS_OPTIONS];

function ManageRequestsPage() {
  const { data, loading, error, refresh } = useAsync(() => listAllRequests());
  const [filter, setFilter] = useState("all");

  const requests = useMemo(() => {
    if (!data) return [];
    return filter === "all" ? data : data.filter((r) => r.status === filter);
  }, [data, filter]);

  return (
    <div>
      <PageHeader title="Заявки" subtitle="Всички клиенти" back />

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={cn(
              "tap shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition-colors",
              filter === item.value
                ? "border-gold bg-gold text-charcoal"
                : "border-white/12 bg-white/[0.03] text-white/50"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <PullToRefresh onRefresh={refresh}>
        {loading ? (
          <LoadingIndicator />
        ) : error ? (
          <div className="px-5 pt-6 text-center text-[12.5px] text-white/50">{error}</div>
        ) : requests.length === 0 ? (
          <div className="pt-6">
            <EmptyState
              icon={ClipboardList}
              title="Няма заявки"
              description={filter === "all" ? "Все още не са постъпили заявки." : "Няма заявки с този статус."}
            />
          </div>
        ) : (
          <div className="space-y-2.5 px-5 pt-4">
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </PullToRefresh>

      <div className="px-5 pt-6">
        <Link to="/admin" className="block text-center text-[11.5px] text-gold">
          ← Към администрацията
        </Link>
      </div>
    </div>
  );
}