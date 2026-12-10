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
import { useAuth } from "@/lib/AuthContext";

const COLORS = {
  background: "#0D0F12",
  gold: "#D6A75C",
  muted: "rgba(255,255,255,0.5)",
  danger: "#E0A1A1",
};

export default function NewRequestPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();

  const serviceId =
    typeof params.serviceId === "string" ? params.serviceId : "";

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: queryError } = await supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (queryError) throw queryError;

      setServices(data || []);
    } catch (err) {
      setError(err?.message || "Услугите не могат да бъдат заредени.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleSubmit = async (values) => {
    if (saving) return;

    setError("");

    if (!user?.id) {
      setError("Трябва да влезете в профила си, за да изпратите заявка.");
      return;
    }

    const service = services.find(
      (item) => item.id === values.service_id
    );

    if (!service) {
      setError("Моля, изберете валидна услуга.");
      return;
    }

    const unitPrice =
      service.starting_price != null
        ? Number(service.starting_price)
        : null;

    const hasUnitPrice =
      unitPrice !== null && Number.isFinite(unitPrice);

    const isPerUnit = Boolean(service.unit_label) && hasUnitPrice;

    const quantity = isPerUnit
      ? Math.max(1, Number(values.quantity) || 1)
      : 1;

    const requestData = {
      created_by_id: user.id,
      customer_name: values.customer_name?.trim() || "",
      customer_email: user.email?.trim() || "",
      customer_phone: values.customer_phone?.trim() || "",
      vehicle_make: values.vehicle_make?.trim() || "",
      vehicle_model: values.vehicle_model?.trim() || "",
      vehicle_year: values.vehicle_year
        ? Number(values.vehicle_year)
        : null,
      service_id: service.id,
      service_name: service.name,
      quantity: Number(quantity),
      unit_price: hasUnitPrice ? unitPrice : null,
      total_price: hasUnitPrice ? unitPrice * Number(quantity) : null,
      materials: values.materials?.trim() || "",
      description: values.description?.trim() || "",
      preferred_date: values.preferred_date || null,
      image_url: values.image_url || null,
      status: "new",
    };
    setSaving(true);

    try {
      const { data, error: insertError } = await supabase
        .from("service_requests")
        .insert(requestData)
        .select()
        .single();

      if (insertError) throw insertError;

      router.replace({
        pathname: "/requests/[requestId]",
        params: { requestId: data.id },
      });
    } catch (err) {
      setError(
        err?.message ||
        "Заявката не беше изпратена. Опитайте отново."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Нова заявка"
        subtitle="Опишете автомобила и услугата"
        back
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text style={styles.loadingText}>
            Зареждане на услугите...
          </Text>
        </View>
      ) : error && services.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retry} onPress={loadServices}>
            Опитай отново
          </Text>
        </View>
      ) : (
        <View style={styles.formContainer}>
          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}

          <RequestForm
            services={services}
            initialValues={{
              customer_name: user?.full_name || "",
              customer_phone: user?.phone || "",
              service_id: serviceId,
            }}
            onSubmit={handleSubmit}
            disabled={saving}
            submitLabel={saving ? "Изпращане..." : "Изпрати заявката"}
          />
        </View>
      )}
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
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 14,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 13,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    textAlign: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retry: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: "600",
    padding: 10,
  },
  formContainer: {
    flex: 1,
  },
});
