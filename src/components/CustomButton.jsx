
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const VARIANTS = {
  primary: {
    backgroundColor: "#D6A75C",
    borderWidth: 0,
  },
  outline: {
    backgroundColor: "rgba(255,255,255,0.02)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  soft: {
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 0,
  },
  danger: {
    backgroundColor: "#B94A48",
    borderWidth: 0,
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 0,
  },
};

const SIZES = {
  sm: {
    minHeight: 36,
    paddingHorizontal: 16,
  },
  md: {
    minHeight: 44,
    paddingHorizontal: 20,
  },
  lg: {
    minHeight: 52,
    paddingHorizontal: 24,
  },
};

const TEXT_COLORS = {
  primary: "#0D0F12",
  outline: "#E8DCC8",
  soft: "#E8DCC8",
  danger: "#FFFFFF",
  ghost: "rgba(232,220,200,0.8)",
};

export default function CustomButton({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className,
  style,
  textStyle,
  fullWidth = false,
  icon: Icon,
  onPress,
  ...props
}) {
  const buttonVariant = VARIANTS[variant] || VARIANTS.primary;
  const buttonSize = SIZES[size] || SIZES.md;
  const textColor = TEXT_COLORS[variant] || TEXT_COLORS.primary;

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        buttonVariant,
        buttonSize,
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={textColor}
        />
      ) : Icon ? (
        <Icon size={16} color={textColor} />
      ) : null}

      {typeof children === "string" || typeof children === "number" ? (
        <Text style={[styles.text, { color: textColor }, textStyle]}>
          {children}
        </Text>
      ) : children ? (
        <View style={styles.children}>
          {children}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    alignSelf: "flex-start",
  },
  fullWidth: {
    alignSelf: "stretch",
    width: "100%",
  },
  text: {
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.15,
    textAlign: "center",
  },
  children: {
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.5,
  },
});
