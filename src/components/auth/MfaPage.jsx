
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { supabase } from "@/api/Client";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { MfaManage } from "@/components/auth/MfaManage";
import { safeReturnTo } from "@/lib/authReturnTo";

const COLORS = {
  background: "#0D0F12",
  card: "#17191D",
  gold: "#D6A75C",
  white: "#FFFFFF",
  muted: "#A1A1AA",
  border: "#3F3F46",
  danger: "#F87171",
};

export function MfaPage({ returnTo = "/" }) {
  const [loading, setLoading] = useState(true);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [error, setError] = useState("");

  const destination = safeReturnTo(returnTo);

  const checkAuthentication = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!sessionData?.session) {
        router.replace("/login");
        return;
      }

      const {
        data: assuranceData,
        error: assuranceError,
      } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (assuranceError) throw assuranceError;

      const needsVerification =
        assuranceData?.currentLevel === "aal1" &&
        assuranceData?.nextLevel === "aal2";

      setRequiresVerification(needsVerification);
    } catch (err) {
      setError(
        err?.message ||
          "Неуспешна проверка на автентикацията."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuthentication();
  }, [checkAuthentication]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.loadingText}>
          Проверка на защитата на профила...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>
          Възникна проблем
        </Text>

        <Text style={styles.error}>
          {error}
        </Text>

        <Pressable
          onPress={checkAuthentication}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>
            Опитай отново
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.replace("/login")}
          style={styles.backButton}
        >
          <Text style={styles.backText}>
            Към входа
          </Text>
        </Pressable>
      </View>
    );
  }

  if (requiresVerification) {
    return (
      <View style={styles.screen}>
        <MfaFlow returnTo={destination} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <MfaManage returnTo={destination} />
    </View>
  );
}

export default MfaPage;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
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
    marginTop: 14,
    textAlign: "center",
  },
  title: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 14,
  },
  error: {
    color: COLORS.danger,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 20,
  },
  primaryButton: {
    minHeight: 48,
    backgroundColor: COLORS.gold,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    width: "100%",
  },
  primaryButtonText: {
    color: "#111111",
    fontSize: 14,
    fontWeight: "700",
  },
  backButton: {
    padding: 16,
    marginTop: 8,
  },
  backText: {
    color: COLORS.muted,
    fontSize: 14,
  },
});
