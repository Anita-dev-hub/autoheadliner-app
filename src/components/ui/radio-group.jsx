
import React, {
  createContext,
  useContext,
  useState,
} from "react";
import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { Circle } from "lucide-react-native";

const RadioGroupContext = createContext(null);

function RadioGroup({
  children,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  style,
  accessibilityLabel,
}) {
  const [internalValue, setInternalValue] = useState(defaultValue);

  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : internalValue;

  const selectValue = (nextValue) => {
    if (disabled) return;

    if (!isControlled) {
      setInternalValue(nextValue);
    }

    onValueChange?.(nextValue);
  };

  return (
    <RadioGroupContext.Provider
      value={{
        value: selectedValue,
        selectValue,
        disabled,
      }}
    >
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={accessibilityLabel}
        style={[styles.group, style]}
      >
        {children}
      </View>
    </RadioGroupContext.Provider>
  );
}

function RadioGroupItem({
  value,
  disabled = false,
  style,
  indicatorStyle,
  size = 20,
  accessibilityLabel,
}) {
  const context = useContext(RadioGroupContext);

  if (!context) {
    throw new Error("RadioGroupItem must be used inside RadioGroup.");
  }

  const isSelected = context.value === value;
  const isDisabled = disabled || context.disabled;

  return (
    <Pressable
      onPress={() => context.selectValue(value)}
      disabled={isDisabled}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        checked: isSelected,
        disabled: isDisabled,
      }}
      style={({ pressed }) => [
        styles.item,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        isSelected && styles.selected,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {isSelected && (
        <View
          style={[
            styles.indicator,
            indicatorStyle,
          ]}
        >
          <Circle
            size={size * 0.55}
            color="#D6A75C"
            fill="#D6A75C"
          />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 8,
  },
  item: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#737983",
    backgroundColor: "transparent",
  },
  selected: {
    borderColor: "#D6A75C",
  },
  indicator: {
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.4,
  },
});

export {
  RadioGroup,
  RadioGroupItem,
};
