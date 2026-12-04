
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { UserX } from "lucide-react-native";

import { useAuth } from "@/lib/AuthContext";
import { AuthLayout } from "./AuthLayout";

const COLORS = {
  primary: "#D6A75C",
  text: "#FFFFFF",
  muted: "#A1A1AA",
  border: "#3F3F46",
};

export function UserNotRegistered() {
  const { logout } = useAuth();

  return (
    <AuthLayout
      icon={UserX}
      title="Достъпът не е разрешен"
      subtitle="Вашият акаунт не е регистриран в AutoRoof."
    >
      <View style={styles.container}>
        <Text style={styles.description}>
          Поискайте покана от администратора на приложението
          или влезте с друг акаунт.
        </Text>

        <Pressable
          onPress={logout}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.buttonText}>
            Изход от профила
          </Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 20,
  },
  description: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  button: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  buttonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
});

