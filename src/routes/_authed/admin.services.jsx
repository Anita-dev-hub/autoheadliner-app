import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2, Wrench } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/PageHeader";
import PullToRefresh from "@/components/PullToRefresh";
import LoadingIndicator from "@/components/LoadingIndicator";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import ServiceEditor from "@/components/admin/ServiceEditor";
import { Image } from "@/components/ui/image";
import useAsync from "@/hooks/useAsync";
import { createService, deleteService, listServices, updateService } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/services")({
  component: ManageServicesPage,
});

function ManageServicesPage() {
  const { data, loading, error, refresh, reload } = useAsync(() => listServices({ includeInactive: true }));
  const [editor, setEditor] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const save = async (values) => {
    const payload = {
      name: values.name,
      short_description: values.short_description,
      description: values.description,
      materials: values.materials,
      estimated_duration: values.estimated_duration,
      starting_price: values.starting_price === "" ? null : Number(values.starting_price),
      unit_label: values.unit_label || "",
      image_url: values.image_url,
      is_active: values.is_active,
    };
    try {
      if (editor?.id) await updateService(editor.id, payload);
      else await createService(payload);
      toast.success(editor?.id ? "Услугата е обновена." : "Услугата е добавена.");
      setEditor(null);
      await reload();
    } catch (e) {
      toast.error(e?.message || "Услугата не беше запазена.");
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteService(toDelete.id);
      toast.success("Услугата е изтрита.");
      setToDelete(null);
      await reload();
    } catch (e) {
      toast.error(e?.message || "Услугата не беше изтрита.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Услуги"
        subtitle="Администрация"
        back
        action={
          <button
            type="button"
            onClick={() => setEditor({})}
            className="tap flex h-9 items-center gap-1 rounded-full bg-gold px-3.5 text-[11.5px] font-semibold text-charcoal"
          >
            <Plus className="h-3.5 w-3.5" />
            Нова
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
              icon={Wrench}
              title="Няма услуги"
              description="Добавете първата услуга в каталога."
              action={<CustomButton onClick={() => setEditor({})}>Добави услуга</CustomButton>}
            />
          </div>
        ) : (
          <div className="space-y-2.5 px-5 pt-4">
            {data.map((service) => (
              <div key={service.id} className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-3">
                <div className="flex gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-graphite">
                    {service.image_url && (
                      <Image src={service.image_url} alt={service.name} fittingType="fill" className="absolute inset-0 h-full w-full" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-white">{service.name}</p>
                    <p className="mt-0.5 text-[11px] text-gold">
                      {formatPrice(service.starting_price, service.unit_label)}
                    </p>
                    <span
                      className={`mt-1.5 inline-flex rounded-full px-2 py-[2px] text-[9.5px] uppercase tracking-[0.12em] ${
                        service.is_active ? "bg-[#7fae87]/15 text-[#9cc9a3]" : "bg-white/10 text-white/40"
                      }`}
                    >
                      {service.is_active ? "Активна" : "Скрита"}
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <CustomButton size="sm" variant="soft" className="flex-1" icon={Pencil} onClick={() => setEditor(service)}>
                    Редакция
                  </CustomButton>
                  <CustomButton
                    size="sm"
                    variant="soft"
                    className="flex-1 text-[#e0a1a1]"
                    icon={Trash2}
                    onClick={() => setToDelete(service)}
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
        <ServiceEditor service={editor.id ? editor : null} onClose={() => setEditor(null)} onSave={save} />
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Изтриване на услуга?"
        message={`„${toDelete?.name || ""}“ ще бъде премахната от каталога.`}
        confirmLabel="Изтрий"
        destructive
        loading={busy}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}