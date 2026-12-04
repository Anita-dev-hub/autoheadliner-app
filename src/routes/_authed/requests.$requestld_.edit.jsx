import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import PageHeader from "@/components/PageHeader";
import LoadingIndicator from "@/components/LoadingIndicator";
import RequestForm from "@/components/requests/RequestForm";
import useAsync from "@/hooks/useAsync";
import { getRequest, listServices, updateRequest } from "@/lib/api";

export const Route = createFileRoute("/_authed/requests/$requestId_/edit")({
  component: EditRequestPage,
});

function EditRequestPage() {
  const { requestId } = Route.useParams();
  const navigate = useNavigate();
  const { data, loading } = useAsync(async () => {
    const [request, services] = await Promise.all([getRequest(requestId), listServices()]);
    return { request, services };
  });

  const handleSubmit = async (values) => {
    try {
      const service = data?.services?.find((s) => s.id === values.service_id);
      const unitPrice = Number(service?.starting_price) || null;
      const isPerUnit = Boolean(service?.unit_label) && Boolean(unitPrice);
      const quantity = isPerUnit ? Math.max(1, Number(values.quantity) || 1) : 1;
      await updateRequest(requestId, {
        customer_name: values.customer_name,
        phone: values.phone,
        car_brand: values.car_brand,
        car_model: values.car_model,
        manufacturing_year: Number(values.manufacturing_year),
        service_id: values.service_id,
        service_name: service?.name || data?.request?.service_name || "",
        quantity,
        unit_price: unitPrice,
        price_unit: service?.unit_label || "",
        total_price: unitPrice ? unitPrice * quantity : null,
        material: values.material,
        description: values.description,
        appointment_date: values.appointment_date || "",
        image_url: values.image_url || "",
      });
      toast.success("Заявката е обновена.");
      navigate({ to: "/requests/$requestId", params: { requestId } });
    } catch (e) {
      toast.error(e?.message || "Промените не бяха запазени.");
    }
  };

  return (
    <div>
      <PageHeader title="Редакция на заявка" back />
      {loading || !data?.request ? (
        <LoadingIndicator />
      ) : (
        <RequestForm
          services={data.services || []}
          submitLabel="Запази промените"
          initialValues={{
            customer_name: data.request.customer_name || "",
            phone: data.request.phone || "",
            car_brand: data.request.car_brand || "",
            car_model: data.request.car_model || "",
            manufacturing_year: data.request.manufacturing_year ? String(data.request.manufacturing_year) : "",
            service_id: data.request.service_id || "",
            quantity: data.request.quantity ? String(data.request.quantity) : "1",
            material: data.request.material || "",
            description: data.request.description || "",
            appointment_date: data.request.appointment_date || "",
            image_url: data.request.image_url || "",
          }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}