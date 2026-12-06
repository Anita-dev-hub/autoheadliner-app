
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
import { ShieldCheck } from "lucide-react-native";

import { supabase } from "@/lib/supabase";

import Hero from "@/components/home/Hero";
import FeaturedServices from "@/components/home/FeaturedServices";
import ProjectsPreview from "@/components/home/ProjectsPreview";
import ProcessSection from "@/components/home/ProcessSection";
import MaterialsSection from "@/components/home/MaterialsSection";
import EquipmentSection from "@/components/home/EquipmentSection";
import ContactCta from "@/components/home/ContactCta";

const COLORS = {
  background: "#0D0F12",
  gold: "#D6A75C",
  beige: "#E8DCC8",
  muted: "rgba(255,255,255,0.5)",
};

export default function HomePage() {
  const router = useRouter();

  const [services, setServices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        servicesResult,
        projectsResult,
        userResult,
      ] = await Promise.all([
        supabase
          .from("services")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),

        supabase
          .from("portfolio_projects")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true })
          .order("completed_at", { ascending: false }),

        supabase.auth.getUser(),
      ]);

      if (servicesResult.error) throw servicesResult.error;
      if (projectsResult.error) throw projectsResult.error;

      setServices(servicesResult.data || []);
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
      setError(err?.message || "Началната страница не може да бъде заредена.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Hero />

      {isAdmin ? (
        <View style={styles.adminWrapper}>
          <Pressable
            onPress={() => router.push("/admin")}
            style={styles.adminButton}
            accessibilityRole="button"
          >
            <View style={styles.adminLeft}>
              <ShieldCheck size={18} color={COLORS.gold} />
              <Text style={styles.adminTitle}>
                Административен панел
              </Text>
            </View>

            <Text style={styles.adminAction}>
              Управление →
            </Text>
          </Pressable>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={COLORS.gold} />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={loadHomeData}>
            <Text style={styles.retryText}>Опитай отново</Text>
          </Pressable>
        </View>
      ) : null}

      <FeaturedServices services={services.slice(0, 5)} />

      <ProjectsPreview projects={projects.slice(0, 4)} />

      <ProcessSection />

      <MaterialsSection />

      <EquipmentSection />

      <ContactCta />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: 32,
  },
  adminWrapper: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  adminButton: {
    minHeight: 54,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(214,167,92,0.25)",
    backgroundColor: "rgba(214,167,92,0.08)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  adminLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flexShrink: 1,
  },
  adminTitle: {
    color: COLORS.beige,
    fontSize: 12,
    fontWeight: "600",
  },
  adminAction: {
    color: COLORS.gold,
    fontSize: 11,
  },
  loading: {
    paddingVertical: 20,
    alignItems: "center",
  },
  errorContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: "center",
    gap: 8,
  },
  errorText: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "center",
  },
  retryText: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: "600",
  },
});
