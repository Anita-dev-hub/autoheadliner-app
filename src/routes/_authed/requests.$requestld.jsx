import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/PageHeader";
import LoadingIndicator from "@/components/LoadingIndicator";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import InfoRow from "@/components/InfoRow";
import SignedImage from "@/components/SignedImage";
import CustomInput from "@/components/CustomInput";
import useAsync from "@/hooks/useAsync";
import { deleteRequest, getRequest, updateRequest } from "@/lib/api";
import { formatDate, formatEuro, pluralizeUnit, STATUS_OPTIONS } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/requests/$requestId")({
  component: RequestDetailsPage,
});

function RequestDetailsPage() {
  const { requestId } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: request, loading, error, refresh } = useAsync(() => getRequest(requestId));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);

  const isAdmin = user?.role === "admin";
  const currentStatus = status || request?.status || "new";

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteRequest(requestId);
      toast.success("Заявката е изтрита.");
      navigate({ to: "/requests", replace: true });
    } catch (e) {
      toast.error(e?.message || "Заявката не беше изтрита.");
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  const handleStatus = async () => {
    setSavingStatus(true);
    try {
      await updateRequest(requestId, { status: currentStatus });
      toast.success("Статусът е обновен.");
      await refresh();
      setStatus("");
    } catch (e) {
      toast.error(e?.message || "Статусът не беше обновен.");
    } finally {
      setSavingStatus(false);
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Заявка" back />
        <LoadingIndicator />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div>
        <PageHeader title="Заявка" back />
        <div className="pt-6">
          <EmptyState
            title="Заявката не е намерена"
            description="Възможно е да е изтрита или да не е ваша."
            action={
              <Link to="/requests">
                <CustomButton>Към заявките</CustomButton>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="fade-up pb-10">
      <PageHeader title="Детайли на заявката" subtitle={`#${request.id.slice(0, 6)}`} back />

      <div className="px-5 pt-4">
        <div className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-[26px] leading-tight text-white">
                {request.car_brand} {request.car_model}
              </p>
              <p className="mt-0.5 text-[11.5px] text-white/40">
                {[request.manufacturing_year, request.service_name].filter(Boolean).join(" · ")}
              </p>
            </div>
            <StatusBadge status={request.status} />
          </div>
        </div>

        {request.image_url && (
          <div className="mt-4 overflow-hidden rounded-3xl border border-white/10">
            <div className="relative h-52 w-full">
              <SignedImage uri={request.image_url} alt="Снимка на тавана" className="absolute inset-0 h-full w-full" />
            </div>
          </div>
        )}

        {(request.total_price || request.unit_price) && (
          <div className="mt-4 rounded-3xl border border-gold/25 bg-gold/[0.06] px-5 py-2">
            <p className="pt-3 text-[10.5px] uppercase tracking-[0.18em] text-gold/80">Цена</p>
            <InfoRow
              label={request.price_unit ? `Брой ${pluralizeUnit(request.price_unit)}` : "Количество"}
              value={String(Number(request.quantity) || 1)}
            />
            <InfoRow
              label="Единична цена"
              value={
                request.price_unit
                  ? `${formatEuro(request.unit_price)} / ${request.price_unit}`
                  : formatEuro(request.unit_price)
              }
            />
            <InfoRow label="Крайна сума" value={formatEuro(request.total_price || request.unit_price)} />
            <div className="h-3" />
          </div>
        )}

        <div className="mt-4 rounded-3xl border border-white/[0.07] bg-white/[0.02] px-5 py-2">
          <InfoRow label="Клиент" value={request.customer_name} />
          <InfoRow label="Телефон" value={request.phone} />
          <InfoRow label="Услуга" value={request.service_name} />
          <InfoRow label="Материал" value={request.material} />
          <InfoRow label="Дата" value={formatDate(request.appointment_date)} />
          <InfoRow label="Създадена" value={formatDate(request.created_date)} />
        </div>

        {request.description && (
          <div className="mt-4 rounded-3xl border border-white/[0.07] bg-white/[0.02] p-5">
            <p className="mb-1.5 text-[10.5px] uppercase tracking-[0.18em] text-white/35">Описание</p>
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-white/60">{request.description}</p>
          </div>
        )}

        {request.admin_note && (
          <div className="mt-4 rounded-3xl border border-gold/25 bg-gold/[0.07] p-5">
            <p className="mb-1.5 text-[10.5px] uppercase tracking-[0.18em] text-gold/80">Бележка от работилницата</p>
            <p className="text-[12.5px] leading-relaxed text-beige/80">{request.admin_note}</p>
          </div>
        )}

        {isAdmin && (
          <div className="mt-4 rounded-3xl border border-white/[0.07] bg-white/[0.02] p-5">
            <p className="mb-3 text-[10.5px] uppercase tracking-[0.18em] text-white/35">Управление на статуса</p>
            <CustomInput as="select" value={currentStatus} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </CustomInput>
            <div className="mt-3 flex gap-2">
              <CustomButton variant="outline" fullWidth onClick={() => setStatus("approved")}>
                Одобри
              </CustomButton>
              <CustomButton variant="outline" fullWidth onClick={() => setStatus("cancelled")}>
                Откажи
              </CustomButton>
            </div>
            <CustomButton className="mt-2" fullWidth loading={savingStatus} onClick={handleStatus}>
              Запази статуса
            </CustomButton>
          </div>
        )}

        <div className="mt-6 space-y-2.5">
          <Link to="/requests/$requestId/edit" params={{ requestId: request.id }}>
            <CustomButton variant="soft" size="lg" fullWidth icon={Pencil}>
              Редактирай заявката
            </CustomButton>
          </Link>
          <CustomButton variant="danger" size="lg" fullWidth icon={Trash2} onClick={() => setConfirmOpen(true)}>
            Изтрий заявката
          </CustomButton>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Изтриване на заявката?"
        message="Това действие е необратимо. Заявката и прикачената снимка ще бъдат премахнати."
        confirmLabel="Изтрий"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}