import { createFileRoute, Link } from "@tanstack/react-router";
import { Images, Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PullToRefresh from "@/components/PullToRefresh";
import PortfolioCard from "@/components/PortfolioCard";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import useAsync from "@/hooks/useAsync";
import { listPortfolio } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/portfolio/")({
  component: PortfolioPage,
});

function PortfolioPage() {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useAsync(() => listPortfolio());
  const isAdmin = user?.role === "admin";

  return (
    <div>
      <PageHeader
        title="Проекти"
        subtitle="Реални завършени автомобили"
        action={
          isAdmin ? (
            <Link
              to="/admin/portfolio"
              className="tap flex h-9 items-center gap-1 rounded-full bg-gold px-3.5 text-[11.5px] font-semibold text-charcoal"
            >
              <Plus className="h-3.5 w-3.5" />
              Нов
            </Link>
          ) : null
        }
      />

      <PullToRefresh onRefresh={refresh}>
        {loading ? (
          <div className="grid grid-cols-2 gap-2.5 px-5 pt-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-white/[0.05]" />
            ))}
          </div>
        ) : error ? (
          <div className="px-5 pt-6">
            <EmptyState
              title="Проектите не могат да се заредят"
              description={error}
              action={<CustomButton onClick={refresh}>Опитай отново</CustomButton>}
            />
          </div>
        ) : !data?.length ? (
          <div className="pt-6">
            <EmptyState
              icon={Images}
              title="Портфолиото е празно"
              description="Тук ще се показват реалните завършени проекти, качени от администратора."
              action={
                isAdmin ? (
                  <Link to="/admin/portfolio">
                    <CustomButton>Добави проект</CustomButton>
                  </Link>
                ) : null
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 px-5 pt-4">
            {data.map((project) => (
              <PortfolioCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </PullToRefresh>
    </div>
  );
}