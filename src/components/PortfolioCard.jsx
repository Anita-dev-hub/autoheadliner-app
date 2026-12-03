import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { formatDateShort } from "@/lib/format";

export default function PortfolioCard({ project, variant = "grid" }) {
  if (variant === "wide") {
    return (
      <Link
        to="/portfolio/$projectId"
        params={{ projectId: project.id }}
        className="tap block overflow-hidden rounded-3xl border border-white/[0.07] bg-graphite"
      >
        <div className="relative h-[190px] w-full">
          <Image
            src={project.after_image_url || project.before_image_url}
            alt={`${project.car_brand} ${project.car_model}`}
            fittingType="fill"
            className="absolute inset-0 h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          {project.before_image_url && project.after_image_url && (
            <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[9.5px] uppercase tracking-[0.16em] text-beige backdrop-blur">
              Преди / След
            </span>
          )}
          <div className="absolute inset-x-4 bottom-4">
            <p className="font-display text-[22px] leading-tight text-white">
              {project.car_brand} {project.car_model}
            </p>
            <p className="mt-0.5 text-[11px] text-white/55">
              {[project.manufacturing_year, project.material, formatDateShort(project.completed_at)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="/portfolio/$projectId"
      params={{ projectId: project.id }}
      className="tap block overflow-hidden rounded-2xl border border-white/[0.07] bg-graphite"
    >
      <div className="relative aspect-[4/5] w-full">
        <Image
          src={project.after_image_url || project.before_image_url}
          alt={`${project.car_brand} ${project.car_model}`}
          fittingType="fill"
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
        <div className="absolute inset-x-3 bottom-3">
          <p className="text-[12.5px] font-semibold leading-tight text-white">{project.car_brand}</p>
          <p className="text-[10.5px] text-white/55">{project.car_model}</p>
        </div>
      </div>
    </Link>
  );
}