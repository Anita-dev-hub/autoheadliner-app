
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
import { useRouter } from "expo-router";
import { Images, Pencil, Plus, Trash2 } from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import ProjectEditor from "@/components/admin/ProjectEditor";
import { formatDateShort } from "@/lib/format";

const COLORS = {
  background: "#0D0F12",
  card: "#171A1F",
  border: "rgba(255,255,255,0.08)",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.48)",
  gold: "#D6A75C",
  danger: "#E0A1A1",
};

function mapProjectFromDatabase(project) {
  return {
    ...project,
    car_brand: project.vehicle_make ?? "",
    car_model: project.vehicle_model ?? "",
    manufacturing_year: project.vehicle_year ?? "",
    service_type: project.title ?? "",
    material: project.materials ?? "",
    completed_at: project.completed_at ?? "",
  };
}

function mapProjectToDatabase(values) {
  return {
    title: values.service_type || `${values.car_brand || ""} ${values.car_model || ""}`.trim(),
    description: values.description || null,
    vehicle_make: values.car_brand || null,
    vehicle_model: values.car_model || null,
    vehicle_year: values.manufacturing_year
      ? Number(values.manufacturing_year)
      : null,
    materials: values.material || null,
    completed_at: values.completed_at || null,
    before_image_url: values.before_image_url || null,
    after_image_url: values.after_image_url || null,
  };
}

export default function ManagePortfolioPage() {
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadProjects = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const { data, error: queryError } = await supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("completed_at", { ascending: false });

      if (queryError) throw queryError;

      setProjects((data || []).map(mapProjectFromDatabase));
    } catch (err) {
      setError(err?.message || "Портфолиото не може да бъде заредено.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const save = async (values) => {
    const payload = mapProjectToDatabase(values);

    try {
      if (editor?.id) {
        const { error: updateError } = await supabase
          .from("portfolio_projects")
          .update(payload)
          .eq("id", editor.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("portfolio_projects")
          .insert(payload);

        if (insertError) throw insertError;
      }

      setEditor(null);
      await loadProjects();
    } catch (err) {
      setError(err?.message || "Проектът не беше запазен.");
    }
  };

  const remove = async () => {
    if (!toDelete?.id) return;

    setBusy(true);

    try {
      const { error: deleteError } = await supabase
        .from("portfolio_projects")
        .delete()
        .eq("id", toDelete.id);

      if (deleteError) throw deleteError;

      setToDelete(null);
      await loadProjects();
    } catch (err) {
      setError(err?.message || "Проектът не беше изтрит.");
    } finally {
      setBusy(false);
    }
  };

  const renderProject = (project) => {
    const imageUri =
      project.after_image_url || project.before_image_url || project.image_url;

    return (
      <View key={project.id} style={styles.projectCard}>
        <View style={styles.projectHeader}>
          <View style={styles.thumbnail}>
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.thumbnailImage}
                resizeMode="cover"
              />
            ) : (
              <Images size={24} color={COLORS.muted} />
            )}
          </View>

          <View style={styles.projectInfo}>
            <Text style={styles.projectName} numberOfLines={1}>
              {[project.car_brand, project.car_model].filter(Boolean).join(" ")}
            </Text>

            <Text style={styles.projectMeta} numberOfLines={1}>
              {[
                project.manufacturing_year,
                project.material,
              ]
                .filter(Boolean)
                .join(" · ") || "Няма допълнителни данни"}
            </Text>

            <Text style={styles.projectDate}>
              {project.completed_at
                ? formatDateShort(project.completed_at)
                : "Без дата"}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <View style={styles.actionButton}>
            <CustomButton
              size="sm"
              variant="soft"
              icon={Pencil}
              onPress={() => setEditor(project)}
            >
              Редакция
            </CustomButton>
          </View>

          <View style={styles.actionButton}>
            <CustomButton
              size="sm"
              variant="soft"
              icon={Trash2}
              onPress={() => setToDelete(project)}
            >
              Изтрий
            </CustomButton>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Портфолио"
        subtitle="Администрация"
        back
        action={
          <Pressable
            onPress={() => setEditor({})}
            style={styles.addButton}
            accessibilityRole="button"
          >
            <Plus size={16} color="#17130D" />
            <Text style={styles.addButtonText}>Нов</Text>
          </Pressable>
        }
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
        </View>
      ) : error && projects.length === 0 ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <CustomButton onPress={() => loadProjects()} variant="outline">
            Опитай отново
          </CustomButton>
        </View>
      ) : projects.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContainer}
          refreshControl={undefined}
        >
          <EmptyState
            icon={Images}
            title="Портфолиото е празно"
            description="Добави реален завършен проект със снимки преди и след."
            action={
              <CustomButton onPress={() => setEditor({})}>
                Добави проект
              </CustomButton>
            }
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshing={refreshing}
          onScrollBeginDrag={() => {}}
        >
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {projects.map(renderProject)}
        </ScrollView>
      )}

      {editor ? (
        <ProjectEditor
          project={editor.id ? editor : null}
          onClose={() => setEditor(null)}
          onSave={save}
        />
      ) : null}

      <ConfirmDialog
        open={!!toDelete}
        title="Изтриване на проект?"
        message={`${toDelete?.car_brand || ""} ${toDelete?.car_model || ""} ще бъде премахнат от портфолиото.`}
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
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 12,
  },
  projectCard: {
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  projectHeader: {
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
  projectInfo: {
    flex: 1,
    minWidth: 0,
  },
  projectName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  projectMeta: {
    marginTop: 4,
    color: COLORS.muted,
    fontSize: 11,
  },
  projectDate: {
    marginTop: 4,
    color: "rgba(255,255,255,0.28)",
    fontSize: 10,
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
  errorContainer: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    textAlign: "center",
    marginBottom: 8,
  },
});
