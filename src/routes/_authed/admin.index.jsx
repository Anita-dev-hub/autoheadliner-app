
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ChevronRight,
  ClipboardList,
  Images,
  Wrench,
} from "lucide-react-native";

import PageHeader from "@/components/PageHeader";
import RequestCard from "@/components/RequestCard";
import {
  getRequestStats,
  listAllRequests,
} from "@/services/services";

const CARDS = [
  { key: "total", label: "Общо заявки", accent: false },
  { key: "new", label: "Нови заявки", accent: true },
  { key: "pending", label: "Чакащи потвърждение", accent: false },
  { key: "inProgress", label: "В процес", accent: false },
  { key: "completed", label: "Завършени заявки", accent: true },
  { key: "projects", label: "Проекти в портфолиото", accent: false },
];

const ADMIN_LINKS = [
  {
    label: "Управление на заявки",
    route: "/admin/requests",
    Icon: ClipboardList,
  },
  {
    label: "Управление на услуги",
    route: "/admin/services",
    Icon: Wrench,
  },
  {
    label: "Управление на портфолио",
    route: "/admin/portfolio",
    Icon: Images,
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();

  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setError("");

    try {
      const [nextStats, nextRequests] = await Promise.all([
        getRequestStats(),
        listAllRequests(),
      ]);

      setStats(nextStats);
      setRequests(Array.isArray(nextRequests) ? nextRequests : []);
    } catch (err) {
      setError(
        err?.message || "Неуспешно зареждане на административното табло."
      );
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);

      try {
        await loadDashboard();
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [loadDashboard]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await loadDashboard();
    } finally {
      setRefreshing(false);
    }
  }, [loadDashboard]);

  return (
    <View style={styles.screen}>
      <PageHeader
        title="Администрация"
        subtitle="AutoRoof управление"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#D6A75C" />
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              onPress={handleRefresh}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Опитай отново</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              {CARDS.map((card) => (
                <View
                  key={card.key}
                  style={[
                    styles.statCard,
                    card.accent && styles.statCardAccent,
                  ]}
                >
                  <Text
                    style={[
                      styles.statValue,
                      card.accent && styles.statValueAccent,
                    ]}
                  >
                    {stats?.[card.key] ?? 0}
                  </Text>

                  <Text style={styles.statLabel}>
                    {card.label}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.links}>
              {ADMIN_LINKS.map(({ label, route, Icon }) => (
                <Pressable
                  key={route}
                  onPress={() => router.push(route)}
                  style={styles.link}
                  accessibilityRole="button"
                >
                  <View style={styles.linkLeft}>
                    <Icon size={18} color="#D6A75C" />
                    <Text style={styles.linkLabel}>{label}</Text>
                  </View>

                  <ChevronRight size={18} color="#777777" />
                </Pressable>
              ))}
            </View>

            <View style={styles.requestsSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Последни заявки
                </Text>

                <Pressable
                  onPress={() => router.push("/admin/requests")}
                >
                  <Text style={styles.allLink}>Всички</Text>
                </Pressable>
              </View>

              {requests.length === 0 ? (
                <Text style={styles.empty}>
                  Няма постъпили заявки.
                </Text>
              ) : (
                requests.slice(0, 5).map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                  />
                ))
              )}
            </View>
          </>
        )}

        {!loading && (
          <Pressable
            onPress={handleRefresh}
            disabled={refreshing}
            style={styles.refreshButton}
          >
            {refreshing ? (
              <ActivityIndicator color="#D6A75C" />
            ) : (
              <Text style={styles.refreshText}>
                Обнови данните
              </Text>
            )}
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0D0F12",
  },
  content: {
    paddingTop: 16,
    paddingBottom: 40,
  },
  loading: {
    paddingVertical: 60,
    alignItems: "center",
  },
  errorContainer: {
    marginHorizontal: 20,
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#211719",
    alignItems: "center",
  },
  errorText: {
    color: "#F0A0A0",
    fontSize: 13,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    padding: 12,
  },
  retryText: {
    color: "#D6A75C",
    fontWeight: "600",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 10,
  },
  statCard: {
    width: "48%",
    flexGrow: 1,
    minHeight: 100,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  statCardAccent: {
    borderColor: "rgba(214,167,92,0.25)",
    backgroundColor: "rgba(214,167,92,0.07)",
  },
  statValue: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "600",
  },
  statValueAccent: {
    color: "#D6A75C",
  },
  statLabel: {
    marginTop: 8,
    color: "rgba(255,255,255,0.45)",
    fontSize: 10,
    letterSpacing: 1,
  },
  links: {
    marginTop: 22,
    paddingHorizontal: 20,
    gap: 8,
  },
  link: {
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "rgba(255,255,255,0.025)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  linkLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  linkLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
  },
  requestsSection: {
    marginTop: 28,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "600",
  },
  allLink: {
    color: "#D6A75C",
    fontSize: 12,
  },
  empty: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "rgba(255,255,255,0.02)",
    color: "rgba(255,255,255,0.4)",
    textAlign: "center",
    fontSize: 12,
  },
  refreshButton: {
    alignSelf: "center",
    marginTop: 24,
    padding: 12,
  },
  refreshText: {
    color: "#D6A75C",
    fontSize: 13,
  },
});
