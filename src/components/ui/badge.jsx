
import React from "react";
import { StyleSheet, Text } from "react-native";

const BADGE_VARIANTS = {
  default: {
    backgroundColor: "#D6A75C",
    borderColor: "#D6A75C",
    color: "#17191D",
  },
  secondary: {
    backgroundColor: "#30343B",
    borderColor: "#30343B",
    color: "#FFFFFF",
  },
  destructive: {
    backgroundColor: "#8F343B",
    borderColor: "#8F343B",
    color: "#FFFFFF",
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: "#555B65",
    color: "#FFFFFF",
  },
};

function Badge({
  children,
  variant = "default",
  style,
  textStyle,
  ...props
}) {
  const colors = BADGE_VARIANTS[variant] || BADGE_VARIANTS.default;

  return (
    <Text
      {...props}
      style={[
        styles.badge,
        {
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          color: colors.color,
        },
        style,
        textStyle,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    overflow: "hidden",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 17,
    textAlignVertical: "center",
  },
});

const badgeVariants = BADGE_VARIANTS;

export { Badge, badgeVariants };
