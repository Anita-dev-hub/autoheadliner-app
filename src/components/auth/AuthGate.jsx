
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";

import { useAuth } from "@/lib/AuthContext";

const COLORS = {
  background: "#0D0F12",
  text: "#FFFFFF",
  muted: "#A6A6A6",
  gold: "#D6A75C",
};

export default function AuthGate({ children }) {
  const router = useRouter();
  const {
    user,
    isLoadingAuth,
    authError,
    refresh,
  } = useAuth();

  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (!isLoadingAuth && !user && !authError) {
      router.replace("/login");
    }
  }, [isLoadingAuth, user, authError, router]);

  const handleRetry = async () => {
    try {
      setIsRetrying(true);
      await refresh();
    } catch {
      // Грешката се обработва и показва от AuthContext.
    } finally {
      setIsRetrying(false);
    }
  };

  if (isLoadingAuth || isRetrying) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.loadingText}>
          Проверка на профила...
        </Text>
      </View>
    );
  }

  if (authError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Неуспешна проверка
        </Text>

        <Text style={styles.errorMessage}>
          {authError.message}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={handleRetry}
          disabled={isRetrying}
        >
          <Text style={styles.retryText}>
            Опитай отново
          </Text>
        </Pressable>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 16,
  },
  errorTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
  },
  errorMessage: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  retryButton: {
    marginTop: 24,
    paddingHorizontal: 26,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: COLORS.gold,
  },
  retryText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "700",
  },
});
