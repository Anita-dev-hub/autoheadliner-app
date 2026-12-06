
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { ClipboardList } from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import RequestCard from "@/components/RequestCard";
import { STATUS_OPTIONS } from "@/lib/format";

const COLORS = {
  background: "#0D0F12",
  gold: "#D6A75C",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.5)",
  border: "rgba(255,255,255,0.12)",
  danger: "#E0A1A1",
};

const FILTERS = [
  { value: "all", label: "Всички" },
  ...STATUS_OPTIONS,
];

export default function ManageRequestsPage() {
  const router = useRouter();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const loadRequests = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const { data: rows, error: queryError } = await supabase
        .from("service_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;

      setData(rows || []);
    } catch (err) {
      setError(err?.message || "Заявките не могат да бъдат заредени.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const requests = useMemo(() => {
    if (filter === "all") return data;
    return data.filter((request) => request.status === filter);
  }, [data, filter]);

  return (
    <View style={styles.container}>
      <PageHeader
        title="Заявки"
        subtitle="Всички клиенти"
        back
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map((item) => {
          const selected = filter === item.value;

          return (
            <Pressable
              key={item.value}
              onPress={() => setFilter(item.value)}
              style={[
                styles.filterButton,
                selected && styles.filterButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  selected && styles.filterTextActive,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            onPress={() => loadRequests()}
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>Опитай отново</Text>
          </Pressable>
        </View>
      ) : requests.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContainer}
          showsVerticalScrollIndicator={false}
        >
          <EmptyState
            icon={ClipboardList}
            title="Няма заявки"
            description={
              filter === "all"
                ? "Все още не са постъпили заявки."
                : "Няма заявки с този статус."
            }
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={() => loadRequests(true)}
        >
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </ScrollView>
      )}

      <Pressable
        onPress={() => router.replace("/admin")}
        style={styles.adminLink}
      >
        <Text style={styles.adminLinkText}>
          ← Към администрацията
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filters: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  filterButtonActive: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.gold,
  },
  filterText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#17130D",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 14,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  retryText: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: "600",
  },
  emptyContainer: {
    flexGrow: 1,
    paddingTop: 24,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 10,
  },
  adminLink: {
    paddingVertical: 18,
    alignItems: "center",
  },
  adminLinkText: {
    color: COLORS.gold,
    fontSize: 12,
  },
});
