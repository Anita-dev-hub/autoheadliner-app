
import React from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import CustomButton from "@/components/CustomButton";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Потвърди",
  cancelLabel = "Отказ",
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={loading ? undefined : onCancel}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={loading ? undefined : onCancel}
          disabled={loading}
          accessibilityLabel="Затвори диалога"
        />

        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>

          {message ? (
            <Text style={styles.message}>{message}</Text>
          ) : null}

          <View style={styles.actions}>
            <View style={styles.buttonWrapper}>
              <CustomButton
                variant="soft"
                fullWidth
                onPress={onCancel}
                disabled={loading}
              >
                {cancelLabel}
              </CustomButton>
            </View>

            <View style={styles.buttonWrapper}>
              <CustomButton
                variant={destructive ? "danger" : "primary"}
                fullWidth
                onPress={onConfirm}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                  />
                ) : (
                  confirmLabel
                )}
              </CustomButton>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: "rgba(0,0,0,0.72)",
  },
  dialog: {
    width: "100%",
    maxWidth: 400,
    padding: 24,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "#1E2126",
    elevation: 16,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
  },
  message: {
    marginTop: 8,
    color: "rgba(255,255,255,0.55)",
    fontSize: 13,
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 24,
  },
  buttonWrapper: {
    flex: 1,
  },
});
