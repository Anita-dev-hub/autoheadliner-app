
import React from "react";
import { View, StyleSheet } from "react-native";

function Skeleton({
  style,
  width,
  height = 16,
  radius = 6,
  ...props
}) {
  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius: radius,
        },
        style,
      ]}
      accessibilityRole="none"
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: "rgba(214, 167, 92, 0.12)",
    overflow: "hidden",
  },
});

export { Skeleton };

