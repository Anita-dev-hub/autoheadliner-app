
import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { formatDateShort } from "@/lib/format";

export default function PortfolioCard({
  project,
  variant = "grid",
}) {
  const router = useRouter();

  if (!project?.id) return null;

  const imageUrl =
    project.after_image_url || project.before_image_url;

  const hasBeforeAfter =
    Boolean(project.before_image_url) &&
    Boolean(project.after_image_url);

  const carName = [project.car_brand, project.car_model]
    .filter(Boolean)
    .join(" ");

  const openProject = () => {
    router.push({
      pathname: "/portfolio/[projectId]",
      params: { projectId: String(project.id) },
    });
  };

  if (variant === "wide") {
    const details = [
      project.manufacturing_year,
      project.material,
      project.completed_at
        ? formatDateShort(project.completed_at)
        : null,
    ]
      .filter(Boolean)
      .join(" · ");

    return (
      <Pressable
        onPress={openProject}
        accessibilityRole="button"
        accessibilityLabel={`Отвори проект ${carName}`}
        style={({ pressed }) => [
          styles.wideCard,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.wideImageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              accessibilityLabel={carName || "Снимка на проект"}
              style={styles.wideImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder} />
          )}

          <View style={styles.wideGradient} />

          {hasBeforeAfter ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>ПРЕДИ / СЛЕД</Text>
            </View>
          ) : null}

          <View style={styles.wideInfo}>
            <Text style={styles.wideTitle} numberOfLines={1}>
              {carName}
            </Text>

            {details ? (
              <Text style={styles.wideDetails} numberOfLines={1}>
                {details}
              </Text>
            ) : null}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={openProject}
      accessibilityRole="button"
      accessibilityLabel={`Отвори проект ${carName}`}
      style={({ pressed }) => [
        styles.gridCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.gridImageContainer}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            accessibilityLabel={carName || "Снимка на проект"}
            style={styles.gridImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder} />
        )}

        <View style={styles.gridGradient} />

        <View style={styles.gridInfo}>
          {project.car_brand ? (
            <Text style={styles.gridBrand} numberOfLines={1}>
              {project.car_brand}
            </Text>
          ) : null}

          {project.car_model ? (
            <Text style={styles.gridModel} numberOfLines={1}>
              {project.car_model}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wideCard: {
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "#202328",
  },
  wideImageContainer: {
    height: 190,
    width: "100%",
    position: "relative",
    backgroundColor: "#171A1F",
  },
  wideImage: {
    width: "100%",
    height: "100%",
  },
  wideGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  badge: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  badgeText: {
    color: "#E8DCC5",
    fontSize: 9.5,
    letterSpacing: 1.4,
  },
  wideInfo: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
  },
  wideTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "600",
  },
  wideDetails: {
    marginTop: 4,
    color: "rgba(255,255,255,0.6)",
    fontSize: 11,
  },
  gridCard: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "#202328",
  },
  gridImageContainer: {
    width: "100%",
    aspectRatio: 4 / 5,
    position: "relative",
    backgroundColor: "#171A1F",
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  gridGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  gridInfo: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
  },
  gridBrand: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "600",
  },
  gridModel: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 10.5,
    marginTop: 2,
  },
  imagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#292D33",
  },
  pressed: {
    opacity: 0.82,
  },
});
