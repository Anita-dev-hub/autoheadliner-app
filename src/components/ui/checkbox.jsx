
import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { Check } from "lucide-react-native";

function Checkbox({
  checked,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  disabled = false,
  style,
  size = 20,
  ...props
}) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);

  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internalChecked;

  const handlePress = () => {
    if (disabled) return;

    const nextValue = !isChecked;

    if (!isControlled) {
      setInternalChecked(nextValue);
    }

    onCheckedChange?.(nextValue);
    onChange?.(nextValue);
  };

  return (
    <Pressable
      {...props}
      accessibilityRole="checkbox"
      accessibilityState={{
        checked: isChecked,
        disabled,
      }}
      disabled={disabled}
      onPress={handlePress}
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: 4,
          backgroundColor: isChecked ? "#D6A75C" : "transparent",
          borderColor: isChecked ? "#D6A75C" : "#777C85",
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {isChecked ? (
        <View style={styles.icon}>
          <Check
            size={size * 0.75}
            color="#17191D"
            strokeWidth={3}
          />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
  },
});

export { Checkbox };
