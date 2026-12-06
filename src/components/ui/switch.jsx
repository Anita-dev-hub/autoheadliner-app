
import React, { useState } from "react";
import {
  Switch as NativeSwitch,
  StyleSheet,
} from "react-native";

function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  style,
  trackColor,
  thumbColor,
  ...props
}) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);

  const isChecked = checked !== undefined
    ? checked
    : internalChecked;

  const handleChange = (nextValue) => {
    if (checked === undefined) {
      setInternalChecked(nextValue);
    }

    onCheckedChange?.(nextValue);
  };

  return (
    <NativeSwitch
      value={isChecked}
      onValueChange={handleChange}
      disabled={disabled}
      trackColor={{
        false: trackColor?.false ?? "#34383F",
        true: trackColor?.true ?? "#D6A75C",
      }}
      thumbColor={thumbColor ?? "#FFFFFF"}
      ios_backgroundColor={trackColor?.false ?? "#34383F"}
      style={[styles.switch, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  switch: {
    transform: [{ scale: 0.95 }],
  },
});

export { Switch };
