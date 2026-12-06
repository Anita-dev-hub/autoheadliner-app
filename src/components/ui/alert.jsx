
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const COLORS = {
  default: {
    background: "#202329",
    border: "#454951",
    text: "#FFFFFF",
    description: "#C4C7CE",
  },
  destructive: {
    background: "#2B191B",
    border: "#8F343B",
    text: "#FCA5A5",
    description: "#F3B4B4",
  },
};

function Alert({ children, variant = "default", style, ...props }) {
  const colors = COLORS[variant] || COLORS.default;

  return (
    <View
      {...props}
      accessibilityRole="alert"
      style={[
        styles.alert,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

function AlertTitle({ children, style, ...props }) {
  return (
    <Text {...props} style={[styles.title, style]}>
      {children}
    </Text>
  );
}

function AlertDescription({ children, style, ...props }) {
  return (
    <Text {...props} style={[styles.description, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  alert: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 5,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  description: {
    color: "#C4C7CE",
    fontSize: 14,
    lineHeight: 21,
  },
});

export { Alert, AlertTitle, AlertDescription };
