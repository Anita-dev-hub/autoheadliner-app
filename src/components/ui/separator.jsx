
import React, { forwardRef } from "react";
import { View, StyleSheet } from "react-native";

const Separator = forwardRef(
  (
    {
      orientation = "horizontal",
      decorative = true,
      style,
      ...props
    },
    ref
  ) => {
    const isHorizontal = orientation === "horizontal";

    return (
      <View
        ref={ref}
        accessible={!decorative}
        accessibilityRole={decorative ? "none" : "separator"}
        accessibilityLabel={decorative ? undefined : "Разделител"}
        style={[
          styles.separator,
          isHorizontal
            ? styles.horizontal
            : styles.vertical,
          style,
        ]}
        {...props}
      />
    );
  }
);

Separator.displayName = "Separator";

const styles = StyleSheet.create({
  separator: {
    flexShrink: 0,
    backgroundColor: "#34383F",
  },
  horizontal: {
    width: "100%",
    height: StyleSheet.hairlineWidth,
  },
  vertical: {
    height: "100%",
    width: StyleSheet.hairlineWidth,
  },
});

export { Separator };
