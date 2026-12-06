
import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function InfoRow({ label, value, style }) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>

      <Text style={styles.value}>
        {value !== null && value !== undefined && value !== ""
          ? String(value)
          : "—"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  label: {
    flexShrink: 1,
    color: "rgba(255,255,255,0.35)",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  value: {
    flex: 1,
    maxWidth: "62%",
    color: "rgba(255,255,255,0.85)",
    fontSize: 12.5,
    lineHeight: 19,
    textAlign: "right",
  },
});
