
import React from "react";
import { Text, StyleSheet } from "react-native";

const Label = React.forwardRef(
  ({ children, style, disabled = false, ...props }, ref) => {
    return (
      <Text
        ref={ref}
        {...props}
        style={[
          styles.label,
          disabled && styles.disabled,
          style,
        ]}
      >
        {children}
      </Text>
    );
  }
);

Label.displayName = "Label";

const styles = StyleSheet.create({
  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Label };
