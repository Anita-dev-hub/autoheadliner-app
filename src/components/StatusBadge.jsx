
import React from "react";
import { StyleSheet, Text } from "react-native";

import { STATUS_META } from "@/lib/format";

const TONES = {
  gold: {
    borderColor: "rgba(214,167,92,0.35)",
    backgroundColor: "rgba(214,167,92,0.12)",
    color: "#D6A75C",
  },
  amber: {
    borderColor: "rgba(215,180,106,0.3)",
    backgroundColor: "rgba(215,180,106,0.12)",
    color: "#E2C184",
  },
  green: {
    borderColor: "rgba(127,174,135,0.3)",
    backgroundColor: "rgba(127,174,135,0.12)",
    color: "#9CC9A3",
  },
  blue: {
    borderColor: "rgba(124,159,191,0.3)",
    backgroundColor: "rgba(124,159,191,0.12)",
    color: "#9FBEDB",
  },
  red: {
    borderColor: "rgba(201,138,138,0.3)",
    backgroundColor: "rgba(201,138,138,0.12)",
    color: "#E0A1A1",
  },
};

export default function StatusBadge({ status, style }) {
  const meta = STATUS_META[status] || STATUS_META.new;
  const tone = TONES[meta.tone] || TONES.gold;

  return (
    <Text
      style={[
        styles.badge,
        {
          borderColor: tone.borderColor,
          backgroundColor: tone.backgroundColor,
          color: tone.color,
        },
        style,
      ]}
      numberOfLines={1}
    >
      {meta.label}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    overflow: "hidden",
    borderWidth: 1,
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 3,
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
});
