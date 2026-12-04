import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, ClipboardList, Images, Wrench } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PullToRefresh from "@/components/PullToRefresh";
import LoadingIndicator from "@/components/LoadingIndicator";
import RequestCard from "@/components/RequestCard";
import useAsync from "@/hooks/useAsync";
import { getRequestStats, listAllRequests } from "@/lib/api";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminDashboardPage,
});

const CARDS = [
  { key: "total", label: "Общо заявки", accent: false },
  { key: "new", label: "Нови заявки", accent: true },
  { key: "pending", label: "Чакащи потвърждение", accent: false },
  { key: "inProgress", label: "В процес", accent: false },
  { key: "completed", label: "Завършени проекти", accent: true },
];

function AdminDashboardPage() {
  const { data, loading, error, refresh } = useAsync(async () => {
    const [stats, requests] = await Promise.all([getRequestStats(), listAllRequests()]);
    return { stats, requests };
  });

  return (
    <div>
      <PageHeader title="Администрация" subtitle="AutoRoof управление" />

      <PullToRefresh onRefresh={refresh}>
        {loading ? (
          <LoadingIndicator />
        ) : error ? (
          <div className="px-5 pt-6 text-center text-[12.5px] text-white/50">{error}</div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5 px-5 pt-4">
              {CARDS.map((card) => (
                <div
                  key={card.key}
                  className={`rounded-3xl border p-4 ${
                    card.accent ? "border-gold/25 bg-gold/[0.07]" : "border-white/[0.07] bg-white/[0.025]"
                  }`}
                >
                  <p className={`font-display text-[30px] leading-none ${card.accent ? "text-gold" : "text-white"}`}>
                    {data.stats[card.key] ?? 0}
                  </p>
                  <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.12em] text-white/35">{card.label}</p>
                </div>
              ))}
              <div className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-4">
                <p className="font-display text-[30px] leading-none text-white">{data.stats.projects ?? 0}</p>
                <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.12em] text-white/35">Проекти в портфолиото</p>
              </div>
            </div>

            <div className="mt-5 space-y-1.5 px-5">
              <Link to="/admin/requests" className="tap flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
                <span className="flex items-center gap-3 text-[13px] text-white/85">
                  <ClipboardList className="h-4 w-4 text-gold" />
                  Управление на заявки
                </span>
                <ChevronRight className="h-4 w-4 text-white/25" />
              </Link>
              <Link to="/admin/services" className="tap flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
                <span className="flex items-center gap-3 text-[13px] text-white/85">
                  <Wrench className="h-4 w-4 text-gold" />
                  Управление на услуги
                </span>
                <ChevronRight className="h-4 w-4 text-white/25" />
              </Link>
              <Link to="/admin/portfolio" className="tap flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
                <span className="flex items-center gap-3 text-[13px] text-white/85">
                  <Images className="h-4 w-4 text-gold" />
                  Управление на портфолио
                </span>
                <ChevronRight className="h-4 w-4 text-white/25" />
              </Link>
            </div>

            <div className="mt-7 px-5">
              <div className="mb-3 flex items-end justify-between">
                <h2 className="font-display text-[22px] text-white">Последни заявки</h2>
                <Link to="/admin/requests" className="text-[11px] text-gold">
                  Всички
                </Link>
              </div>
              {data.requests.length === 0 ? (
                <p className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-6 text-center text-[12px] text-white/35">
                  Няма постъпили заявки.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.requests.slice(0, 5).map((request) => (
                    <RequestCard key={request.id} request={request} />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </PullToRefresh>
    </div>
  );
}