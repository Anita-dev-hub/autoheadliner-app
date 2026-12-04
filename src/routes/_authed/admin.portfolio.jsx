import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Images, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/PageHeader";
import PullToRefresh from "@/components/PullToRefresh";
import LoadingIndicator from "@/components/LoadingIndicator";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import ProjectEditor from "@/components/admin/ProjectEditor";
import { Image } from "@/components/ui/image";
import useAsync from "@/hooks/useAsync";
import { createProject, deleteProject, listPortfolio, updateProject } from "@/lib/api";
import { formatDateShort } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/portfolio")({
  component: ManagePortfolioPage,
});

function ManagePortfolioPage() {
  const { data, loading, error, refresh, reload } = useAsync(() => listPortfolio());
  const [editor, setEditor] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const save = async (values) => {
    const payload = {
      car_brand: values.car_brand,
      car_model: values.car_model,
      manufacturing_year: values.manufacturing_year ? Number(values.manufacturing_year) : null,
      service_type: values.service_type,
      material: values.material,
      description: values.description,
      completed_at: values.completed_at || "",
      before_image_url: values.before_image_url,
      after_image_url: values.after_image_url,
    };
    try {
      if (editor?.id) await updateProject(editor.id, payload);
      else await createProject(payload);
      toast.success(editor?.id ? "Проектът е обновен." : "Проектът е добавен.");
      setEditor(null);
      await reload();
    } catch (e) {
      toast.error(e?.message || "Проектът не беше запазен.");
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteProject(toDelete.id);
      toast.success("Проектът е изтрит.");
      setToDelete(null);
      await reload();
    } catch (e) {
      toast.error(e?.message || "Проектът не беше изтрит.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Портфолио"
        subtitle="Администрация"
        back
        action={
          <button
            type="button"
            onClick={() => setEditor({})}
            className="tap flex h-9 items-center gap-1 rounded-full bg-gold px-3.5 text-[11.5px] font-semibold text-charcoal"
          >
            <Plus className="h-3.5 w-3.5" />
            Нов
          </button>
        }
      />

      <PullToRefresh onRefresh={refresh}>
        {loading ? (
          <LoadingIndicator />
        ) : error ? (
          <div className="px-5 pt-6 text-center text-[12.5px] text-white/50">{error}</div>
        ) : !data?.length ? (
          <div className="pt-6">
            <EmptyState
              icon={Images}
              title="Портфолиото е празно"
              description="Качете реален завършен проект със снимки преди и след."
              action={<CustomButton onClick={() => setEditor({})}>Добави проект</CustomButton>}
            />
          </div>
        ) : (
          <div className="space-y-2.5 px-5 pt-4">
            {data.map((project) => (
              <div key={project.id} className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-3">
                <div className="flex gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-graphite">
                    {(project.after_image_url || project.before_image_url) && (
                      <Image
                        src={project.after_image_url || project.before_image_url}
                        alt={project.car_model}
                        fittingType="fill"
                        className="absolute inset-0 h-full w-full"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-white">
                      {project.car_brand} {project.car_model}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/40">
                      {[project.manufacturing_year, project.material].filter(Boolean).join(" · ")}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-white/25">{formatDateShort(project.completed_at)}</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <CustomButton size="sm" variant="soft" className="flex-1" icon={Pencil} onClick={() => setEditor(project)}>
                    Редакция
                  </CustomButton>
                  <CustomButton
                    size="sm"
                    variant="soft"
                    className="flex-1 text-[#e0a1a1]"
                    icon={Trash2}
                    onClick={() => setToDelete(project)}
                  >
                    Изтрий
                  </CustomButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </PullToRefresh>

      {editor && (
        <ProjectEditor project={editor.id ? editor : null} onClose={() => setEditor(null)} onSave={save} />
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Изтриване на проект?"
        message={`${toDelete?.car_brand || ""} ${toDelete?.car_model || ""} ще бъде премахнат от портфолиото.`}
        confirmLabel="Изтрий"
        destructive
        loading={busy}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}