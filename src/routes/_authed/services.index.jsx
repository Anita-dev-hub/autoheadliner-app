import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Wrench } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PullToRefresh from "@/components/PullToRefresh";
import ServiceCard from "@/components/ServiceCard";
import LoadingIndicator, { CardSkeleton } from "@/components/LoadingIndicator";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import useAsync from "@/hooks/useAsync";
import { listServices } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/services/")({
  component: ServicesPage,
});

function ServicesPage() {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useAsync(() => listServices());
  const isAdmin = user?.role === "admin";

  return (
    <div>
      <PageHeader
        title="Услуги"
        subtitle="Каталог на работилницата"
        action={
          isAdmin ? (
            <Link
              to="/admin/services"
              className="tap flex h-9 items-center gap-1 rounded-full bg-gold px-3.5 text-[11.5px] font-semibold text-charcoal"
            >
              <Plus className="h-3.5 w-3.5" />
              Нова
            </Link>
          ) : null
        }
      />

      <PullToRefresh onRefresh={refresh}>
        {loading ? (
          <div className="pt-4">
            <CardSkeleton count={4} />
          </div>
        ) : error ? (
          <div className="px-5 pt-6">
            <EmptyState
              title="Услугите не могат да се заредят"
              description={error}
              action={<CustomButton onClick={refresh}>Опитай отново</CustomButton>}
            />
          </div>
        ) : !data?.length ? (
          <div className="pt-6">
            <EmptyState
              icon={Wrench}
              title="Няма добавени услуги"
              description="Каталогът ще се появи тук, след като администраторът добави услуги."
            />
          </div>
        ) : (
          <div className="space-y-2.5 px-5 pt-4">
            {data.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </PullToRefresh>

      <p className="px-5 pb-4 pt-6 text-center text-[10.5px] leading-relaxed text-white/25">
        Всички цени са ориентировъчни. Крайната цена се определя след оглед на автомобила.
      </p>
    </div>
  );
}