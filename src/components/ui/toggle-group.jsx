
import React, {
  createContext,
  useContext,
  useState,
} from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const ToggleGroupContext = createContext(null);

function ToggleGroup({
  children,
  type = "single",
  value,
  defaultValue,
  onValueChange,
  variant = "default",
  size = "default",
  disabled = false,
  style,
}) {
  const initialValue = defaultValue ?? (type === "multiple" ? [] : "");

  const [internalValue, setInternalValue] = useState(initialValue);

  const selectedValue = value !== undefined ? value : internalValue;

  const selectValue = (itemValue) => {
    if (disabled) return;

    let nextValue;

    if (type === "multiple") {
      const current = Array.isArray(selectedValue) ? selectedValue : [];

      nextValue = current.includes(itemValue)
        ? current.filter((item) => item !== itemValue)
        : [...current, itemValue];
    } else {
      nextValue = selectedValue === itemValue ? "" : itemValue;
    }

    if (value === undefined) {
      setInternalValue(nextValue);
    }

    onValueChange?.(nextValue);
  };

  return (
    <ToggleGroupContext.Provider
      value={{
        type,
        value: selectedValue,
        selectValue,
        variant,
        size,
        disabled,
      }}
    >
      <View
        style={[styles.group, style]}
        accessibilityRole="toolbar"
      >
        {children}
      </View>
    </ToggleGroupContext.Provider>
  );
}

function ToggleGroupItem({
  children,
  value,
  variant,
  size,
  disabled = false,
  style,
  textStyle,
  ...props
}) {
  const context = useContext(ToggleGroupContext);

  if (!context) {
    throw new Error("ToggleGroupItem must be used inside ToggleGroup.");
  }

  const isSelected = context.type === "multiple"
    ? Array.isArray(context.value) && context.value.includes(value)
    : context.value === value;

  const isDisabled = disabled || context.disabled;

  const currentVariant = variant || context.variant;
  const currentSize = size || context.size;

  return (
    <Pressable
      onPress={() => context.selectValue(value)}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{
        selected: isSelected,
        disabled: isDisabled,
      }}
      style={({ pressed }) => [
        styles.item,
        currentSize === "sm" && styles.small,
        currentSize === "lg" && styles.large,
        currentSize === "default" && styles.defaultSize,
        currentVariant === "outline" && styles.outline,
        currentVariant === "secondary" && styles.secondary,
        currentVariant === "ghost" && styles.ghost,
        isSelected && styles.selected,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      {typeof children === "string" || typeof children === "number" ? (
        <Text
          style={[
            styles.text,
            isSelected && styles.selectedText,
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

const styles = StyleSheet.create({
  group: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  item: {
    minHeight: 36,
    minWidth: 36,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 7,
    backgroundColor: "#20242A",
  },
  defaultSize: {
    minHeight: 36,
  },
  small: {
    minHeight: 30,
    minWidth: 30,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  large: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  outline: {
    borderWidth: 1,
    borderColor: "#34383F",
    backgroundColor: "transparent",
  },
  secondary: {
    backgroundColor: "#30343B",
  },
  ghost: {
    backgroundColor: "transparent",
  },
  selected: {
    backgroundColor: "#D6A75C",
  },
  text: {
    color: "#E5E7EB",
    fontSize: 13,
    fontWeight: "500",
  },
  selectedText: {
    color: "#171A1F",
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.45,
  },
});

export { ToggleGroup, ToggleGroupItem };
