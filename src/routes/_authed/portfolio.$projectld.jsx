import { createFileRoute, Link } from "@tanstack/react-router";
import PageHeader from "@/components/PageHeader";
import LoadingIndicator from "@/components/LoadingIndicator";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import BeforeAfter from "@/components/BeforeAfter";
import InfoRow from "@/components/InfoRow";
import useAsync from "@/hooks/useAsync";
import { getProject } from "@/lib/api";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/portfolio/$projectId")({
  component: ProjectDetailsPage,
});

function ProjectDetailsPage() {
  const { projectId } = Route.useParams();
  const { data: project, loading, error } = useAsync(() => getProject(projectId));

  if (loading) {
    return (
      <div>
        <PageHeader title="Проект" back />
        <LoadingIndicator />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div>
        <PageHeader title="Проект" back />
        <div className="pt-6">
          <EmptyState
            title="Проектът не е намерен"
            description="Възможно е да е премахнат от портфолиото."
            action={
              <Link to="/portfolio">
                <CustomButton>Към проектите</CustomButton>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="fade-up pb-10">
      <PageHeader title={`${project.car_brand} ${project.car_model}`} subtitle="Завършен проект" back />

      <div className="px-5 pt-4">
        <BeforeAfter
          before={project.before_image_url}
          after={project.after_image_url}
          alt={`${project.car_brand} ${project.car_model}`}
        />
        <p className="mt-2 text-center text-[10.5px] text-white/30">Плъзнете, за да сравните преди и след</p>

        <div className="mt-6 rounded-3xl border border-white/[0.07] bg-white/[0.02] px-5 py-2">
          <InfoRow label="Марка" value={project.car_brand} />
          <InfoRow label="Модел" value={project.car_model} />
          <InfoRow label="Година" value={project.manufacturing_year} />
          <InfoRow label="Услуга" value={project.service_type} />
          <InfoRow label="Материал" value={project.material} />
          <InfoRow label="Завършен" value={formatDate(project.completed_at)} />
        </div>

        {project.description && (
          <div className="mt-5">
            <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Описание</h2>
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-white/60">{project.description}</p>
          </div>
        )}

        <div className="mt-7">
          <Link to="/requests/new">
            <CustomButton size="lg" fullWidth>
              Искам такъв резултат
            </CustomButton>
          </Link>
        </div>
      </div>
    </div>
  );
}