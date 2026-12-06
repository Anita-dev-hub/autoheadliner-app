
import React, { useState } from "react";

import {
  Pressable,
  StyleSheet,
  Text,
} from "react-native";

const toggleVariants = ({ variant = "default", size = "default" } = {}) => ({
  variant,
  size,
});

const Toggle = React.forwardRef(
  (
    {
      pressed,
      defaultPressed = false,
      onPressedChange,
      disabled = false,
      variant = "default",
      size = "default",
      style,
      textStyle,
      children,
      ...props
    },
    ref
  ) => {
    const [internalPressed, setInternalPressed] = useState(defaultPressed);

    const isPressed = pressed !== undefined
      ? pressed
      : internalPressed;

    const handlePress = () => {
      if (disabled) return;

      const nextValue = !isPressed;

      if (pressed === undefined) {
        setInternalPressed(nextValue);
      }

      onPressedChange?.(nextValue);
    };

    return (
      <Pressable
        ref={ref}
        onPress={handlePress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{
          selected: isPressed,
          disabled,
        }}
        style={({ pressed: isTouchPressed }) => [
          styles.toggle,
          size === "sm" && styles.small,
          size === "default" && styles.defaultSize,
          size === "lg" && styles.large,
          variant === "outline" && styles.outline,
          isPressed && styles.active,
          isTouchPressed && !disabled && styles.touchPressed,
          disabled && styles.disabled,
          style,
        ]}
        {...props}
      >
        {typeof children === "string" || typeof children === "number" ? (
          <Text
            style={[
              styles.text,
              isPressed && styles.activeText,
              textStyle,
            ]}
          >
            {children}
          </Text>
        ) : (
          children
        )}
      </Pressable>
    );
  }
);

Toggle.displayName = "Toggle";

const styles = StyleSheet.create({
  toggle: {
    minWidth: 36,
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 7,
    backgroundColor: "transparent",
  },
  defaultSize: {
    minWidth: 36,
    minHeight: 36,
  },
  small: {
    minWidth: 32,
    minHeight: 32,
    paddingHorizontal: 6,
  },
  large: {
    minWidth: 40,
    minHeight: 40,
    paddingHorizontal: 10,
  },
  outline: {
    borderWidth: 1,
    borderColor: "#34383F",
  },
  active: {
    backgroundColor: "#30343B",
  },
  text: {
    color: "#E5E7EB",
    fontSize: 14,
    fontWeight: "500",
  },
  activeText: {
    color: "#D6A75C",
  },
  touchPressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.45,
  },
});

export { Toggle, toggleVariants };
