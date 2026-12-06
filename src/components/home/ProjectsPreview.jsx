
import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight, Images } from "lucide-react-native";

import SectionHeading from "@/components/SectionHeading";
import PortfolioCard from "@/components/PortfolioCard";
import EmptyState from "@/components/EmptyState";

export default function ProjectsPreview({ projects = [] }) {
  const router = useRouter();

  const hasProjects =
    Array.isArray(projects) && projects.length > 0;

  return (
    <View style={styles.section}>
      <SectionHeading
        overline="Портфолио"
        title="Завършени проекти"
        action={
          hasProjects ? (
            <Pressable
              onPress={() => router.push("/portfolio")}
              style={styles.action}
              accessibilityRole="button"
              accessibilityLabel="Всички проекти"
            >
              <Text style={styles.actionText}>Всички</Text>
              <ChevronRight size={14} color="#D6A75C" />
            </Pressable>
          ) : null
        }
      />

      {!hasProjects ? (
        <EmptyState
          icon={Images}
          title="Все още няма добавени проекти"
          description="Портфолиото се попълва от администратора с реални завършени автомобили."
        />
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.projectsList}
          keyboardShouldPersistTaps="handled"
        >
          {projects.map((project) => (
            <View
              key={project.id}
              style={styles.projectCard}
            >
              <PortfolioCard project={project} />
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 48,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingBottom: 4,
  },
  actionText: {
    color: "#D6A75C",
    fontSize: 11.5,
    fontWeight: "500",
  },
  projectsList: {
    paddingHorizontal: 20,
    paddingBottom: 4,
    gap: 12,
  },
  projectCard: {
    width: 220,
    flexShrink: 0,
  },
});
