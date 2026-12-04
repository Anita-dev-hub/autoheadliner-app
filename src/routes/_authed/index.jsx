import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import Hero from "@/components/home/Hero";
import FeaturedServices from "@/components/home/FeaturedServices";
import ProjectsPreview from "@/components/home/ProjectsPreview";
import ProcessSection from "@/components/home/ProcessSection";
import MaterialsSection from "@/components/home/MaterialsSection";
import EquipmentSection from "@/components/home/EquipmentSection";
import ContactCta from "@/components/home/ContactCta";
import useAsync from "@/hooks/useAsync";
import { listPortfolio, listServices } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/")({
  component: HomePage,
});

function HomePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data } = useAsync(async () => {
    const [services, projects] = await Promise.all([listServices(), listPortfolio()]);
    return { services, projects };
  });

  return (
    <div className="fade-up">
      <Hero />

      {isAdmin && (
        <div className="px-5 pt-6">
          <Link
            to="/admin"
            className="tap flex items-center justify-between rounded-2xl border border-gold/25 bg-gold/[0.08] px-4 py-3"
          >
            <span className="flex items-center gap-2 text-[12px] font-medium text-beige">
              <ShieldCheck className="h-4 w-4 text-gold" />
              Административен панел
            </span>
            <span className="text-[11px] text-gold">Управление →</span>
          </Link>
        </div>
      )}

      <FeaturedServices services={data?.services?.slice(0, 5) || []} />
      <ProjectsPreview projects={data?.projects?.slice(0, 4) || []} />
      <ProcessSection />
      <MaterialsSection />
      <EquipmentSection />
      <ContactCta />
    </div>
  );
}