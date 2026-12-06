
import React from "react";
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
} from "react-native";

export default function LoadingIndicator({
  label = "Зареждане…",
}) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color="#D6A75C" />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

export function CardSkeleton({ count = 3 }) {
  const safeCount = Math.max(0, Math.floor(count));

  return (
    <View style={styles.skeletonList}>
      {Array.from({ length: safeCount }).map((_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.thumbnail} />

          <View style={styles.content}>
            <View style={styles.titleLine} />
            <View style={styles.descriptionLine} />
            <View style={styles.shortLine} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 64,
  },
  label: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 11.5,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  skeletonList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  thumbnail: {
    width: 74,
    height: 74,
    flexShrink: 0,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  content: {
    flex: 1,
    gap: 10,
    paddingVertical: 4,
  },
  titleLine: {
    width: "66%",
    height: 12,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  descriptionLine: {
    width: "100%",
    height: 10,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  shortLine: {
    width: "33%",
    height: 10,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
});
