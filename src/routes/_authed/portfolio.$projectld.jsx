
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import BeforeAfter from "@/components/BeforeAfter";
import InfoRow from "@/components/InfoRow";
import { formatDate } from "@/lib/format";

const COLORS = {
  background: "#0D0F12",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.5)",
  gold: "#D6A75C",
  border: "rgba(255,255,255,0.07)",
};

export default function ProjectDetailsPage() {
  const { projectId } = useLocalSearchParams();
  const router = useRouter();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProject() {
      if (!projectId || typeof projectId !== "string") {
        setError("Невалиден идентификатор на проекта.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const { data, error: queryError } = await supabase
          .from("portfolio_projects")
          .select("*")
          .eq("id", projectId)
          .eq("is_published", true)
          .maybeSingle();

        if (queryError) throw queryError;

        if (active) {
          setProject(data || null);
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Проектът не може да бъде зареден.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProject();

    return () => {
      active = false;
    };
  }, [projectId]);

  if (loading) {
    return (
      <View style={styles.container}>
        <PageHeader title="Проект" back />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
        </View>
      </View>
    );
  }

  if (error || !project) {
    return (
      <View style={styles.container}>
        <PageHeader title="Проект" back />
        <View style={styles.emptyContainer}>
          <EmptyState
            title="Проектът не е намерен"
            description={
              error
                ? "Възможно е проектът временно да не може да бъде зареден."
                : "Възможно е да е премахнат или вече да не е публикуван."
            }
            action={
              <CustomButton onPress={() => router.replace("/portfolio")}>
                Към проектите
              </CustomButton>
            }
          />
        </View>
      </View>
    );
  }

  const title = [project.vehicle_make, project.vehicle_model]
    .filter(Boolean)
    .join(" ");

  const year = project.vehicle_year
    ? String(project.vehicle_year)
    : "—";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <PageHeader
        title={title || "Проект"}
        subtitle="Завършен проект"
        back
      />

      <View style={styles.body}>
        <BeforeAfter
          before={project.before_image_url}
          after={project.after_image_url}
          alt={title || "Автомобилен проект"}
        />

        <Text style={styles.compareHint}>
          Плъзнете, за да сравните преди и след
        </Text>

        <View style={styles.infoCard}>
          <InfoRow
            label="Марка"
            value={project.vehicle_make || "—"}
          />
          <InfoRow
            label="Модел"
            value={project.vehicle_model || "—"}
          />
          <InfoRow
            label="Година"
            value={year}
          />
          <InfoRow
            label="Услуга"
            value={project.title || "—"}
          />
          <InfoRow
            label="Материал"
            value={project.materials || "—"}
          />
          <InfoRow
            label="Завършен"
            value={
              project.completed_at
                ? formatDate(project.completed_at)
                : "—"
            }
          />
        </View>

        {project.description ? (
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>
              ОПИСАНИЕ
            </Text>
            <Text style={styles.description}>
              {project.description}
            </Text>
          </View>
        ) : null}

        <View style={styles.cta}>
          <CustomButton
            size="lg"
            fullWidth
            onPress={() => router.push("/requests/new")}
          >
            Искам такъв резултат
          </CustomButton>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    flex: 1,
    paddingTop: 24,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  compareHint: {
    marginTop: 10,
    textAlign: "center",
    color: "rgba(255,255,255,0.3)",
    fontSize: 10.5,
  },
  infoCard: {
    marginTop: 24,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  descriptionContainer: {
    marginTop: 22,
  },
  descriptionTitle: {
    marginBottom: 8,
    color: "rgba(255,255,255,0.45)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  description: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
  },
  cta: {
    marginTop: 28,
  },
});
