
import React from "react";
import {
  StyleSheet,
  TextInput,
} from "react-native";

const Textarea = React.forwardRef(
  (
    {
      style,
      minHeight = 60,
      editable = true,
      placeholderTextColor = "#8B929C",
      ...props
    },
    ref
  ) => {
    return (
      <TextInput
        ref={ref}
        multiline
        textAlignVertical="top"
        editable={editable}
        placeholderTextColor={placeholderTextColor}
        style={[
          styles.textarea,
          { minHeight },
          !editable && styles.disabled,
          style,
        ]}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";

const styles = StyleSheet.create({
  textarea: {
    width: "100%",
    minHeight: 60,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#34383F",
    borderRadius: 8,
    backgroundColor: "transparent",
    color: "#FFFFFF",
    fontSize: 14,
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Textarea };
