
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { ShieldAlert } from "lucide-react-native";

import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/lib/supabase";

export default function AdminLayout() {
  const router = useRouter();
  const { user, isLoadingAuth } = useAuth();

  const [checkingRole, setCheckingRole] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkError, setCheckError] = useState("");

  useEffect(() => {
    let active = true;

    const checkAdminRole = async () => {
      if (!user?.id) {
        if (active) {
          setIsAdmin(false);
          setCheckingRole(false);
        }
        return;
      }

      setCheckingRole(true);
      setCheckError("");

      try {
        // Администраторската роля ще се проверява чрез защитена
        // таблица profiles, а не чрез user_metadata.
        const { data, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (error) throw error;

        if (active) {
          setIsAdmin(data?.role === "admin");
        }
      } catch (error) {
        if (active) {
          setIsAdmin(false);
          setCheckError(
            error?.message ||
              "Неуспешна проверка на администраторския достъп."
          );
        }
      } finally {
        if (active) setCheckingRole(false);
      }
    };

    if (!isLoadingAuth) {
      checkAdminRole();
    }

    return () => {
      active = false;
    };
  }, [user?.id, isLoadingAuth]);

  if (isLoadingAuth || checkingRole) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#D6A75C" />
      </View>
    );
  }

  if (!user || !isAdmin) {
    return (
      <View style={styles.denied}>
        <View style={styles.iconCircle}>
          <ShieldAlert size={26} color="#E0A1A1" />
        </View>

        <Text style={styles.title}>Няма достъп</Text>

        <Text style={styles.description}>
          {checkError ||
            "Тази секция е достъпна само за администратора на AutoRoof."}
        </Text>

        <Pressable
          onPress={() => router.replace("/")}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Към началото</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#0D0F12" },
      }}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    minHeight: 300,
    backgroundColor: "#0D0F12",
    alignItems: "center",
    justifyContent: "center",
  },
  denied: {
    flex: 1,
    minHeight: 500,
    paddingHorizontal: 32,
    backgroundColor: "#0D0F12",
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircle: {
    width: 56,
    height: 56,
    marginBottom: 18,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(224,161,161,0.3)",
    backgroundColor: "rgba(224,161,161,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "600",
  },
  description: {
    maxWidth: 280,
    marginTop: 10,
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
  button: {
    marginTop: 24,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: "rgba(214,167,92,0.45)",
    borderRadius: 12,
  },
  buttonText: {
    color: "#D6A75C",
    fontSize: 13,
    fontWeight: "600",
  },
});
