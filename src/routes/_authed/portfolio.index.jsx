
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
import { Images, Plus } from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import PortfolioCard from "@/components/PortfolioCard";
import EmptyState from "@/components/EmptyState";

const COLORS = {
  background: "#0D0F12",
  gold: "#D6A75C",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.5)",
};

export default function PortfolioPage() {
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const loadPortfolio = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const [projectsResult, userResult] = await Promise.all([
        supabase
          .from("portfolio_projects")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true })
          .order("completed_at", { ascending: false }),

        supabase.auth.getUser(),
      ]);

      if (projectsResult.error) throw projectsResult.error;

      setProjects(projectsResult.data || []);

      const user = userResult.data?.user;

      if (user) {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        setIsAdmin(!profileError && profile?.role === "admin");
      } else {
        setIsAdmin(false);
      }
    } catch (err) {
      setError(err?.message || "Проектите не могат да бъдат заредени.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  return (
    <View style={styles.container}>
      <PageHeader
        title="Проекти"
        subtitle="Реални завършени автомобили"
        action={
          isAdmin ? (
            <Pressable
              onPress={() => router.push("/admin/portfolio")}
              style={styles.addButton}
              accessibilityRole="button"
            >
              <Plus size={15} color="#17130D" />
              <Text style={styles.addButtonText}>Нов</Text>
            </Pressable>
          ) : null
        }
      />

      {loading ? (
        <ScrollView
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          {[0, 1, 2, 3].map((item) => (
            <View key={item} style={styles.skeleton} />
          ))}
        </ScrollView>
      ) : error ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            title="Проектите не могат да се заредят"
            description={error}
            action={
              <Pressable
                onPress={() => loadPortfolio()}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>Опитай отново</Text>
              </Pressable>
            }
          />
        </View>
      ) : projects.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContainer}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={() => loadPortfolio(true)}
        >
          <EmptyState
            icon={Images}
            title="Портфолиото е празно"
            description="Тук ще се показват реалните завършени проекти, качени от администратора."
            action={
              isAdmin ? (
                <Pressable
                  onPress={() => router.push("/admin/portfolio")}
                  style={styles.addEmptyButton}
                >
                  <Text style={styles.addEmptyButtonText}>
                    Добави проект
                  </Text>
                </Pressable>
              ) : null
            }
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={() => loadPortfolio(true)}
        >
          {projects.map((project) => (
            <View key={project.id} style={styles.gridItem}>
              <PortfolioCard project={project} />
            </View>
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
  grid: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  gridItem: {
    width: "48.5%",
  },
  skeleton: {
    width: "48.5%",
    aspectRatio: 4 / 5,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  emptyContainer: {
    flexGrow: 1,
    paddingTop: 24,
    paddingBottom: 32,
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
  addEmptyButton: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 22,
  },
  addEmptyButtonText: {
    color: "#17130D",
    fontSize: 12,
    fontWeight: "700",
  },
});
