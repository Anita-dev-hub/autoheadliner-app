import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";

import { useAuth } from "@/lib/AuthContext";
import { LoginPage } from "@/components/auth/LoginPage";
import { RegisterPage } from "@/components/auth/RegisterPage";

const COLORS = {
  background: "#0D0F12",
  gold: "#D6A75C",
  text: "#FFFFFF",
  muted: "#A7ADB5",
};

export default function ProfilePage() {
  const { user, isLoadingAuth, logout } = useAuth();
  const router = useRouter();

  if (isLoadingAuth) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Моят профил</Text>

      <Text style={styles.label}>Име</Text>
      <Text style={styles.value}>{user.full_name || "Не е посочено"}</Text>

      <Text style={styles.label}>Имейл</Text>
      <Text style={styles.value}>{user.email || "Няма имейл"}</Text>

      <Text style={styles.label}>Телефон</Text>
      <Text style={styles.value}>{user.phone || "Не е посочен"}</Text>

      <Pressable
        style={styles.button}
        onPress={() => router.push("/requests")}
      >
        <Text style={styles.buttonText}>Моите заявки</Text>
      </Pressable>

      <Pressable
        style={styles.logout}
        onPress={logout}
      >
        <Text style={styles.logoutText}>Изход от профила</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    paddingTop: 65,
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: COLORS.gold,
    fontSize: 27,
    fontWeight: "700",
    marginBottom: 35,
  },
  label: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 20,
  },
  value: {
    color: COLORS.text,
    fontSize: 16,
    marginTop: 6,
  },
  button: {
    marginTop: 35,
    backgroundColor: COLORS.gold,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: COLORS.background,
    fontWeight: "700",
  },
  logout: {
    marginTop: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 12,
    alignItems: "center",
  },
  logoutText: {
    color: COLORS.gold,
    fontWeight: "600",
  },
});
