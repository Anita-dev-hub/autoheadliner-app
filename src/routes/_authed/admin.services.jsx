
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Plus, Pencil, Trash2, Wrench } from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import ServiceEditor from "@/components/admin/ServiceEditor";
import { formatPrice } from "@/lib/format";

const COLORS = {
  background: "#0D0F12",
  card: "#171A1F",
  border: "rgba(255,255,255,0.08)",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.45)",
  gold: "#D6A75C",
  green: "#9CC9A3",
  danger: "#E0A1A1",
};

export default function ManageServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadServices = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const { data, error: queryError } = await supabase
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (queryError) throw queryError;

      setServices(data || []);
    } catch (err) {
      setError(err?.message || "Услугите не могат да бъдат заредени.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const save = async (values) => {
    const payload = {
      name: values.name,
      short_description: values.short_description || null,
      description: values.description || null,
      materials: values.materials || null,
      estimated_duration: values.estimated_duration || null,
      starting_price:
        values.starting_price === "" ||
        values.starting_price === null ||
        values.starting_price === undefined
          ? null
          : Number(values.starting_price),
      unit_label: values.unit_label || "",
      image_url: values.image_url || null,
      is_active: Boolean(values.is_active),
    };

    if (
      payload.starting_price !== null &&
      (!Number.isFinite(payload.starting_price) ||
        payload.starting_price < 0)
    ) {
      setError("Въведи валидна цена.");
      return;
    }

    try {
      if (editor?.id) {
        const { error: updateError } = await supabase
          .from("services")
          .update(payload)
          .eq("id", editor.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("services")
          .insert(payload);

        if (insertError) throw insertError;
      }

      setEditor(null);
      await loadServices();
    } catch (err) {
      setError(err?.message || "Услугата не беше запазена.");
    }
  };

  const remove = async () => {
    if (!toDelete?.id) return;

    setBusy(true);

    try {
      const { error: deleteError } = await supabase
        .from("services")
        .delete()
        .eq("id", toDelete.id);

      if (deleteError) throw deleteError;

      setToDelete(null);
      await loadServices();
    } catch (err) {
      setError(err?.message || "Услугата не беше изтрита.");
    } finally {
      setBusy(false);
    }
  };

  const renderService = (service) => (
    <View key={service.id} style={styles.serviceCard}>
      <View style={styles.serviceHeader}>
        <View style={styles.thumbnail}>
          {service.image_url ? (
            <Image
              source={{ uri: service.image_url }}
              style={styles.thumbnailImage}
              resizeMode="cover"
            />
          ) : (
            <Wrench size={24} color={COLORS.muted} />
          )}
        </View>

        <View style={styles.serviceInfo}>
          <Text style={styles.serviceName} numberOfLines={1}>
            {service.name}
          </Text>

          <Text style={styles.price}>
            {formatPrice(service.starting_price, service.unit_label)}
          </Text>

          <View
            style={[
              styles.statusBadge,
              service.is_active
                ? styles.activeBadge
                : styles.inactiveBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                service.is_active
                  ? styles.activeText
                  : styles.inactiveText,
              ]}
            >
              {service.is_active ? "АКТИВНА" : "СКРИТА"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <View style={styles.actionButton}>
          <CustomButton
            size="sm"
            variant="soft"
            icon={Pencil}
            onPress={() => setEditor(service)}
          >
            Редакция
          </CustomButton>
        </View>

        <View style={styles.actionButton}>
          <CustomButton
            size="sm"
            variant="soft"
            icon={Trash2}
            onPress={() => setToDelete(service)}
          >
            Изтрий
          </CustomButton>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <PageHeader
        title="Услуги"
        subtitle="Администрация"
        back
        action={
          <Pressable
            onPress={() => setEditor({})}
            style={styles.addButton}
            accessibilityRole="button"
          >
            <Plus size={16} color="#17130D" />
            <Text style={styles.addButtonText}>Нова</Text>
          </Pressable>
        }
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
        </View>
      ) : error && services.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <CustomButton
            variant="outline"
            onPress={() => loadServices()}
          >
            Опитай отново
          </CustomButton>
        </View>
      ) : services.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyContainer}>
          <EmptyState
            icon={Wrench}
            title="Няма услуги"
            description="Добави първата услуга в каталога."
            action={
              <CustomButton onPress={() => setEditor({})}>
                Добави услуга
              </CustomButton>
            }
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={() => loadServices(true)}
        >
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {services.map(renderService)}
        </ScrollView>
      )}

      {editor ? (
        <ServiceEditor
          service={editor.id ? editor : null}
          onClose={() => setEditor(null)}
          onSave={save}
        />
      ) : null}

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
    gap: 16,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 12,
  },
  serviceCard: {
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  serviceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
  },
  serviceInfo: {
    flex: 1,
    minWidth: 0,
  },
  serviceName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  price: {
    marginTop: 4,
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: "600",
  },
  statusBadge: {
    alignSelf: "flex-start",
    marginTop: 7,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  activeBadge: {
    backgroundColor: "rgba(127,174,135,0.15)",
  },
  inactiveBadge: {
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  statusText: {
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: "700",
  },
  activeText: {
    color: COLORS.green,
  },
  inactiveText: {
    color: COLORS.muted,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
  },
  addButton: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: COLORS.gold,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  addButtonText: {
    color: "#17130D",
    fontSize: 12,
    fontWeight: "700",
  },
  emptyContainer: {
    flexGrow: 1,
    paddingTop: 24,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    textAlign: "center",
    marginBottom: 10,
  },
});
