
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Plus, Wrench } from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import ServiceCard from "@/components/ServiceCard";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import { useAuth } from "@/lib/AuthContext";

const COLORS = {
  background: "#0D0F12",
  gold: "#D6A75C",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.4)",
};

export default function ServicesPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";

  const loadServices = useCallback(async (isRefresh = false) => {
    console.log("ACTUAL SUPABASE URL:", supabase.supabaseUrl);
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const { data, error: queryError } = await supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (queryError) throw queryError;

      setServices(data || []);
    } catch (err) {
      console.log("SUPABASE SERVICES ERROR:", JSON.stringify(err, null, 2));
      setError(
        `${err?.code || "ERROR"}: ${err?.message || "Неизвестна грешка"}`
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  return (
    <View style={styles.container}>
      <PageHeader
        title="Услуги"
        subtitle="Каталог на работилницата"
        action={
          isAdmin ? (
            <Pressable
              onPress={() => router.push("/admin/services")}
              style={styles.addButton}
              accessibilityRole="button"
            >
              <Plus size={15} color="#17130D" />
              <Text style={styles.addButtonText}>Нова</Text>
            </Pressable>
          ) : null
        }
      />

      {loading ? (
        <ScrollView contentContainerStyle={styles.loadingContent}>
          {[0, 1, 2, 3].map((item) => (
            <View key={item} style={styles.skeletonCard}>
              <View style={styles.skeletonImage} />
              <View style={styles.skeletonDetails}>
                <View style={styles.skeletonLine} />
                <View style={styles.skeletonShortLine} />
              </View>
            </View>
          ))}
        </ScrollView>
      ) : error ? (
        <ScrollView
          contentContainerStyle={styles.emptyContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadServices(true)}
              tintColor={COLORS.gold}
            />
          }
        >
          <EmptyState
            title="Услугите не могат да се заредят"
            description={error}
            action={
              <CustomButton onPress={() => loadServices()}>
                Опитай отново
              </CustomButton>
            }
          />
        </ScrollView>
      ) : services.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadServices(true)}
              tintColor={COLORS.gold}
            />
          }
        >
          <EmptyState
            icon={Wrench}
            title="Няма добавени услуги"
            description="Каталогът ще се появи тук, след като администраторът добави услуги."
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadServices(true)}
              tintColor={COLORS.gold}
            />
          }
        >
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}

          <Text style={styles.disclaimer}>
            Всички цени са ориентировъчни. Крайната цена се определя след
            оглед на автомобила.
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 30,
    gap: 10,
  },
  loadingContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
  },
  skeletonCard: {
    minHeight: 112,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 12,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  skeletonImage: {
    width: 82,
    height: 82,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  skeletonDetails: {
    flex: 1,
    gap: 12,
  },
  skeletonLine: {
    width: "75%",
    height: 13,
    borderRadius: 7,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  skeletonShortLine: {
    width: "48%",
    height: 10,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  emptyContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 30,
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
    fontSize: 11.5,
    fontWeight: "700",
  },
  disclaimer: {
    paddingTop: 18,
    paddingBottom: 8,
    color: "rgba(255,255,255,0.25)",
    fontSize: 10.5,
    lineHeight: 17,
    textAlign: "center",
  },
});
