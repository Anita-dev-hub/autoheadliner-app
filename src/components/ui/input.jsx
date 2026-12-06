
import React from "react";
import {
  StyleSheet,
  TextInput,
} from "react-native";

const Input = React.forwardRef(
  (
    {
      type,
      style,
      editable,
      disabled = false,
      placeholderTextColor = "#9297A1",
      keyboardType,
      secureTextEntry,
      ...props
    },
    ref
  ) => {
    const resolvedKeyboardType =
      keyboardType ||
      (type === "email" ? "email-address" :
        type === "number" || type === "tel" ? "numeric" :
        "default");

    const isSecure =
      secureTextEntry !== undefined
        ? secureTextEntry
        : type === "password";

    return (
      <TextInput
        ref={ref}
        {...props}
        editable={editable !== undefined ? editable : !disabled}
        keyboardType={resolvedKeyboardType}
        secureTextEntry={isSecure}
        placeholderTextColor={placeholderTextColor}
        style={[
          styles.input,
          (disabled || editable === false) && styles.disabled,
          style,
        ]}
      />
    );
  }
);

Input.displayName = "Input";

const styles = StyleSheet.create({
  input: {
    minHeight: 44,
    width: "100%",
    borderWidth: 1,
    borderColor: "#454951",
    borderRadius: 8,
    backgroundColor: "#202329",
    color: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Input };
