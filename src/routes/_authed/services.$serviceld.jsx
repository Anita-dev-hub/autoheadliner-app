import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Layers, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import LoadingIndicator from "@/components/LoadingIndicator";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import { Image } from "@/components/ui/image";
import useAsync from "@/hooks/useAsync";
import { getService } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authed/services/$serviceId")({
  component: ServiceDetailsPage,
});

function ServiceDetailsPage() {
  const { serviceId } = Route.useParams();
  const { data: service, loading, error } = useAsync(() => getService(serviceId));

  if (loading) {
    return (
      <div>
        <PageHeader title="Услуга" back />
        <LoadingIndicator />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div>
        <PageHeader title="Услуга" back />
        <div className="pt-6">
          <EmptyState
            title="Услугата не е намерена"
            description="Възможно е да е премахната от каталога."
            action={
              <Link to="/services">
                <CustomButton>Към услугите</CustomButton>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const materials = (service.materials || "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  return (
    <div className="fade-up pb-36">
      <div className="relative h-[300px] w-full">
        {service.image_url ? (
          <Image src={service.image_url} alt={service.name} fittingType="fill" className="absolute inset-0 h-full w-full" />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(140deg,#2b2f36,#1b1e23)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/20 to-charcoal/40" />
        <div className="absolute inset-x-0 top-0">
          <PageHeader title="" back transparent />
        </div>
        <div className="absolute inset-x-5 bottom-5">
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-gold/90">Услуга</p>
          <h1 className="font-display text-[30px] font-medium leading-tight text-white">{service.name}</h1>
        </div>
      </div>

      <div className="px-5 pt-5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">Цена</p>
            <p className="mt-1 text-[13px] font-semibold text-gold">
              {formatPrice(service.starting_price, service.unit_label)}
            </p>
            {service.unit_label && Number(service.starting_price) > 0 && (
              <p className="mt-1 text-[10.5px] leading-relaxed text-white/35">
                Цена за една {service.unit_label}. Броят се избира при заявка.
              </p>
            )}
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">Срок</p>
            <p className="mt-1 text-[13px] font-semibold text-beige">{service.estimated_duration || "По договаряне"}</p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/50">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            Описание
          </h2>
          <p className="whitespace-pre-line text-[13px] leading-relaxed text-white/60">
            {service.description || service.short_description || "Описание предстои."}
          </p>
        </div>

        {materials.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/50">
              <Layers className="h-3.5 w-3.5 text-gold" />
              Налични материали
            </h2>
            <div className="flex flex-wrap gap-2">
              {materials.map((m) => (
                <span
                  key={m}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11.5px] text-beige/80"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-start gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/80" />
          <p className="text-[11.5px] leading-relaxed text-white/40">
            Срокът зависи от състоянието на основата и избрания плат. Уточнява се при оглед.
          </p>
        </div>
      </div>

      <div className="fixed bottom-24 left-1/2 z-30 w-full max-w-[440px] -translate-x-1/2 px-5">
        <Link to="/requests/new" search={{ serviceId: service.id }} className="block">
          <CustomButton size="lg" fullWidth>
            Изпрати запитване
          </CustomButton>
        </Link>
      </div>
    </div>
  );
}