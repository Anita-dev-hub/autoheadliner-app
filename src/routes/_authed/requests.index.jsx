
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
import { ClipboardList, Plus } from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import RequestCard from "@/components/RequestCard";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import { useAuth } from "@/lib/AuthContext";

const COLORS = {
  background: "#0D0F12",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.5)",
  gold: "#D6A75C",
  danger: "#E0A1A1",
};

export default function RequestsPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async (isRefresh = false) => {
    if (!user?.id) {
      setRequests([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const { data, error: queryError } = await supabase
        .from("service_requests")
        .select("*")
        .eq("created_by_id", user.id)
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;

      setRequests(data || []);
    } catch (err) {
      setError(err?.message || "Заявките не могат да бъдат заредени.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const openNewRequest = () => {
    router.push("/requests/new");
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Моите заявки"
        subtitle="История и статус"
        action={
          <Pressable
            onPress={openNewRequest}
            style={styles.addButton}
            accessibilityRole="button"
          >
            <Plus size={15} color="#17130D" />
            <Text style={styles.addButtonText}>Нова</Text>
          </Pressable>
        }
      />

      {loading ? (
        <ScrollView
          contentContainerStyle={styles.loadingContent}
          showsVerticalScrollIndicator={false}
        >
          {[0, 1, 2].map((item) => (
            <View key={item} style={styles.skeletonCard}>
              <View style={styles.skeletonLine} />
              <View style={styles.skeletonShortLine} />
            </View>
          ))}
        </ScrollView>
      ) : error ? (
        <ScrollView
          contentContainerStyle={styles.emptyContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadRequests(true)}
              tintColor={COLORS.gold}
            />
          }
        >
          <EmptyState
            title="Заявките не могат да се заредят"
            description={error}
            action={
              <CustomButton onPress={() => loadRequests()}>
                Опитай отново
              </CustomButton>
            }
          />
        </ScrollView>
      ) : requests.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadRequests(true)}
              tintColor={COLORS.gold}
            />
          }
        >
          <EmptyState
            icon={ClipboardList}
            title="Още нямате заявки"
            description="Изпратете запитване със снимка на тавана и ще получите оферта и срок."
            action={
              <CustomButton onPress={openNewRequest}>
                Създай заявка
              </CustomButton>
            }
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadRequests(true)}
              tintColor={COLORS.gold}
            />
          }
        >
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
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
    paddingBottom: 40,
    gap: 10,
  },
  loadingContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
  },
  skeletonCard: {
    minHeight: 100,
    padding: 18,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.04)",
    gap: 14,
  },
  skeletonLine: {
    width: "65%",
    height: 13,
    borderRadius: 7,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  skeletonShortLine: {
    width: "40%",
    height: 10,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  emptyContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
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
});
