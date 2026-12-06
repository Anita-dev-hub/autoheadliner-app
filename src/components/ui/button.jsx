
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";

const BUTTON_VARIANTS = {
  default: {
    backgroundColor: "#D6A75C",
    borderColor: "#D6A75C",
    textColor: "#17191D",
  },
  destructive: {
    backgroundColor: "#A33B43",
    borderColor: "#A33B43",
    textColor: "#FFFFFF",
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: "#555B65",
    textColor: "#FFFFFF",
  },
  secondary: {
    backgroundColor: "#30343B",
    borderColor: "#30343B",
    textColor: "#FFFFFF",
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    textColor: "#FFFFFF",
  },
  link: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    textColor: "#D6A75C",
  },
};

const BUTTON_SIZES = {
  default: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 9,
    fontSize: 14,
  },
  sm: {
    minHeight: 34,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 12,
  },
  lg: {
    minHeight: 44,
    paddingHorizontal: 28,
    paddingVertical: 11,
    fontSize: 14,
  },
  icon: {
    width: 40,
    height: 40,
    paddingHorizontal: 0,
    paddingVertical: 0,
    fontSize: 14,
  },
};

function renderButtonChildren(children, color, fontSize, textStyle) {
  return React.Children.map(children, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      return (
        <Text
          style={[
            styles.buttonText,
            { color, fontSize },
            textStyle,
          ]}
        >
          {child}
        </Text>
      );
    }

    return child;
  });
}

function Button({
  children,
  variant = "default",
  size = "default",
  onPress,
  disabled = false,
  loading = false,
  style,
  textStyle,
  accessibilityLabel,
  ...props
}) {
  const colors = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.default;
  const dimensions = BUTTON_SIZES[size] || BUTTON_SIZES.default;

  const isDisabled = disabled || loading;

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
        },
        dimensions,
        variant === "link" && styles.linkButton,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.textColor} />
      ) : (
        renderButtonChildren(
          children,
          colors.textColor,
          dimensions.fontSize,
          textStyle
        )
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  buttonText: {
    fontWeight: "500",
    textAlign: "center",
  },
  linkButton: {
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    minHeight: 0,
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.5,
  },
});

// Запазва имената на вариантите за съвместимост с останалия код.
const buttonVariants = (options = {}) => ({
  variant: options.variant || "default",
  size: options.size || "default",
});

export { Button, buttonVariants };
