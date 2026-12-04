import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PullToRefresh from "@/components/PullToRefresh";
import RequestCard from "@/components/RequestCard";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import { CardSkeleton } from "@/components/LoadingIndicator";
import useAsync from "@/hooks/useAsync";
import { listMyRequests } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/requests/")({
  component: RequestsPage,
});

function RequestsPage() {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useAsync(() => (user?.id ? listMyRequests(user.id) : []));

  return (
    <div>
      <PageHeader
        title="Моите заявки"
        subtitle="История и статус"
        action={
          <Link
            to="/requests/new"
            className="tap flex h-9 items-center gap-1 rounded-full bg-gold px-3.5 text-[11.5px] font-semibold text-charcoal"
          >
            <Plus className="h-3.5 w-3.5" />
            Нова
          </Link>
        }
      />

      <PullToRefresh onRefresh={refresh}>
        {loading ? (
          <div className="pt-4">
            <CardSkeleton count={3} />
          </div>
        ) : error ? (
          <div className="px-5 pt-6">
            <EmptyState
              title="Заявките не могат да се заредят"
              description={error}
              action={<CustomButton onClick={refresh}>Опитай отново</CustomButton>}
            />
          </div>
        ) : !data?.length ? (
          <div className="pt-6">
            <EmptyState
              icon={ClipboardList}
              title="Още нямате заявки"
              description="Изпратете запитване със снимка на тавана и ще получите оферта и срок."
              action={
                <Link to="/requests/new">
                  <CustomButton>Създай заявка</CustomButton>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-2.5 px-5 pt-4">
            {data.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </PullToRefresh>
    </div>
  );
}