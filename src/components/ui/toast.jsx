
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import ToastMessage from "react-native-toast-message";
import { X } from "lucide-react-native";

const ToastProvider = ({ children }) => children;

const ToastViewport = () => null;

function Toast({
  children,
  variant = "default",
  style,
}) {
  return (
    <View
      style={[
        styles.toast,
        variant === "destructive" && styles.destructive,
        style,
      ]}
    >
      {children}
    </View>
  );
}

function ToastTitle({ children, style }) {
  return (
    <Text style={[styles.title, style]}>
      {children}
    </Text>
  );
}

function ToastDescription({ children, style }) {
  return (
    <Text style={[styles.description, style]}>
      {children}
    </Text>
  );
}

function ToastClose({
  onPress,
  style,
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Затвори известието"
      hitSlop={8}
      style={style}
    >
      <X size={16} color="#FFFFFF" />
    </Pressable>
  );
}

function ToastAction({
  children,
  onPress,
  style,
  disabled = false,
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.action, style]}
    >
      {typeof children === "string" ? (
        <Text style={styles.actionText}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

const toastConfig = {
  success: (props) => (
    <View style={[styles.toast, styles.success]}>
      <View style={styles.message}>
        <Text style={styles.title}>{props.text1}</Text>
        {!!props.text2 && (
          <Text style={styles.description}>{props.text2}</Text>
        )}
      </View>
    </View>
  ),

  error: (props) => (
    <View style={[styles.toast, styles.destructive]}>
      <View style={styles.message}>
        <Text style={styles.title}>{props.text1}</Text>
        {!!props.text2 && (
          <Text style={styles.description}>{props.text2}</Text>
        )}
      </View>
    </View>
  ),

  info: (props) => (
    <View style={styles.toast}>
      <View style={styles.message}>
        <Text style={styles.title}>{props.text1}</Text>
        {!!props.text2 && (
          <Text style={styles.description}>{props.text2}</Text>
        )}
      </View>
    </View>
  ),
};

const styles = StyleSheet.create({
  toast: {
    width: "92%",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#34383F",
    backgroundColor: "#20242A",
    elevation: 5,
  },
  success: {
    borderColor: "#3D8060",
  },
  destructive: {
    borderColor: "#A94343",
    backgroundColor: "#442626",
  },
  message: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  description: {
    color: "#D1D5DB",
    fontSize: 12,
  },
  action: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#555B64",
  },
  actionText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
});

export {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
  toastConfig,
};
