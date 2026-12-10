
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import RequestForm from "@/components/requests/RequestForm";

const COLORS = {
  background: "#0D0F12",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.5)",
  gold: "#D6A75C",
  danger: "#E0A1A1",
};

function mapRequestToForm(request) {
  return {
    customer_name: request.customer_name || "",
    phone: request.customer_phone || request.phone || "",
    car_brand: request.vehicle_make || "",
    car_model: request.vehicle_model || "",
    manufacturing_year: request.vehicle_year
      ? String(request.vehicle_year)
      : "",
    service_id: request.service_id || "",
    quantity: request.quantity ? String(request.quantity) : "1",
    material: request.materials || "",
    description: request.description || "",
    appointment_date: request.preferred_date || "",
    image_url: request.image_url || "",
  };
}

export default function EditRequestPage() {
  const { requestId } = useLocalSearchParams();
  const router = useRouter();

  const [request, setRequest] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    if (!requestId || typeof requestId !== "string") {
      setError("Невалиден номер на заявката.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [requestResult, servicesResult] = await Promise.all([
        supabase
          .from("service_requests")
          .select("*")
          .eq("id", requestId)
          .maybeSingle(),

        supabase
          .from("services")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
      ]);

      if (requestResult.error) throw requestResult.error;
      if (servicesResult.error) throw servicesResult.error;

      if (!requestResult.data) {
        setRequest(null);
        setError("Заявката не е намерена или нямате достъп до нея.");
        return;
      }

      setRequest(requestResult.data);
      setServices(servicesResult.data || []);
    } catch (err) {
      setError(err?.message || "Заявката не може да бъде заредена.");
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (values) => {
    if (!request || saving) return;

    setSaving(true);
    setError("");

    try {
      const service = services.find(
        (item) => item.id === values.service_id
      );

      const unitPrice =
        service?.starting_price != null
          ? Number(service.starting_price)
          : null;

      const hasUnitPrice =
        unitPrice !== null && Number.isFinite(unitPrice);

      const isPerUnit = Boolean(service?.unit_label) && hasUnitPrice;

      const quantity = isPerUnit
        ? Math.max(1, Number(values.quantity) || 1)
        : 1;

      const updateData = {
        customer_name: values.customer_name?.trim() || "",
        customer_phone: values.customer_phone?.trim() || "",
        vehicle_make: values.vehicle_make?.trim() || "",
        vehicle_model: values.vehicle_model?.trim() || "",
        vehicle_year: values.vehicle_year
          ? Number(values.vehicle_year)
          : null,
        service_id: values.service_id || null,
        service_name: service?.name || request.service_name || "",
        quantity: Number(quantity),
        unit_price: hasUnitPrice ? unitPrice : null,
        total_price: hasUnitPrice
          ? unitPrice * Number(quantity)
          : null,
        materials: values.materials?.trim() || "",
        description: values.description?.trim() || "",
        preferred_date: values.preferred_date || null,
        image_url: values.image_url || null,
      };

      const { error: updateError } = await supabase
        .from("service_requests")
        .update(updateData)
        .eq("id", requestId);

      if (updateError) throw updateError;

      router.replace(`/requests/${requestId}`);
    } catch (err) {
      setError(err?.message || "Промените не бяха запазени.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <PageHeader title="Редакция на заявка" back />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text style={styles.loadingText}>Зареждане на заявката...</Text>
        </View>
      ) : error && !request ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : request ? (
        <View style={styles.formContainer}>
          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}

          <RequestForm
            services={services}
            initialValues={mapRequestToForm(request)}
            submitLabel={saving ? "Запазване..." : "Запази промените"}
            onSubmit={handleSubmit}
            disabled={saving}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 13,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    textAlign: "center",
    padding: 16,
  },
  formContainer: {
    flex: 1,
  },
});
