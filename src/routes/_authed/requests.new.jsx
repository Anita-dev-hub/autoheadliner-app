import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import PageHeader from "@/components/PageHeader";
import LoadingIndicator from "@/components/LoadingIndicator";
import RequestForm from "@/components/requests/RequestForm";
import useAsync from "@/hooks/useAsync";
import { createRequest, listServices } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/requests/new")({
  validateSearch: (search) => ({
    serviceId: typeof search.serviceId === "string" ? search.serviceId : undefined,
  }),
  component: NewRequestPage,
});

function NewRequestPage() {
  const { user } = useAuth();
  const { serviceId } = Route.useSearch();
  const navigate = useNavigate();
  const { data: services, loading } = useAsync(() => listServices());

  const handleSubmit = async (values) => {
    try {
      const service = services?.find((s) => s.id === values.service_id);
      const unitPrice = Number(service?.starting_price) || null;
      const isPerUnit = Boolean(service?.unit_label) && Boolean(unitPrice);
      const quantity = isPerUnit ? Math.max(1, Number(values.quantity) || 1) : 1;
      const created = await createRequest({
        customer_name: values.customer_name,
        phone: values.phone,
        car_brand: values.car_brand,
        car_model: values.car_model,
        manufacturing_year: Number(values.manufacturing_year),
        service_id: values.service_id,
        service_name: service?.name || "",
        quantity,
        unit_price: unitPrice,
        price_unit: service?.unit_label || "",
        total_price: unitPrice ? unitPrice * quantity : null,
        material: values.material,
        description: values.description,
        appointment_date: values.appointment_date || "",
        image_url: values.image_url || "",
        status: "new",
      });
      toast.success("Заявката е изпратена успешно.");
      navigate({ to: "/requests/$requestId", params: { requestId: created.id } });
    } catch (e) {
      toast.error(e?.message || "Заявката не беше изпратена. Опитайте отново.");
    }
  };

  return (
    <div>
      <PageHeader title="Нова заявка" subtitle="Опишете автомобила и услугата" back />
      {loading ? (
        <LoadingIndicator label="Зареждане на услугите" />
      ) : (
        <RequestForm
          services={services || []}
          initialValues={{
            customer_name: user?.full_name || "",
            phone: user?.phone || "",
            service_id: serviceId || "",
          }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}