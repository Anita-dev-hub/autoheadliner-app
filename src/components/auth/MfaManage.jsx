
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { supabase } from "@/api/Client";

const COLORS = {
  background: "#0D0F12",
  card: "#17191D",
  gold: "#D6A75C",
  white: "#FFFFFF",
  muted: "#A1A1AA",
  border: "#3F3F46",
  danger: "#F87171",
};

export function MfaManage({ returnTo = "/" }) {
  const [factors, setFactors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [code, setCode] = useState("");
  const [challengeId, setChallengeId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadFactors = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: factorError } =
        await supabase.auth.mfa.listFactors();

      if (factorError) throw factorError;

      const allFactors = [
        ...(data?.totp || []).map((factor) => ({
          ...factor,
          factorType: "totp",
        })),
        ...(data?.phone || []).map((factor) => ({
          ...factor,
          factorType: "phone",
        })),
      ];

      setFactors(allFactors);
    } catch (err) {
      setError(err?.message || "Неуспешно зареждане на MFA настройките.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFactors();
  }, [loadFactors]);

  const startDisable = async (factor) => {
    setSelected(factor);
    setCode("");
    setChallengeId(null);
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const { data, error: challengeError } =
        await supabase.auth.mfa.challenge({
          factorId: factor.id,
        });

      if (challengeError) throw challengeError;

      setChallengeId(data.id);
      setMessage(
        factor.factorType === "phone"
          ? "Изпратихме код за потвърждение на телефона."
          : "Въведи текущия код от приложението за удостоверяване."
      );
    } catch (err) {
      setError(err?.message || "Неуспешно започване на потвърждението.");
    } finally {
      setBusy(false);
    }
  };

  const cancelDisable = () => {
    setSelected(null);
    setCode("");
    setChallengeId(null);
    setError("");
    setMessage("");
  };

  const confirmDisable = async () => {
    if (!selected || !challengeId || code.trim().length < 6 || busy) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { error: verifyError } =
        await supabase.auth.mfa.verify({
          factorId: selected.id,
          challengeId,
          code: code.trim(),
        });

      if (verifyError) throw verifyError;

      const { error: unenrollError } =
        await supabase.auth.mfa.unenroll({
          factorId: selected.id,
        });

      if (unenrollError) throw unenrollError;

      setSelected(null);
      setCode("");
      setChallengeId(null);
      setMessage("Методът за удостоверяване е премахнат успешно.");

      await loadFactors();
    } catch (err) {
      setError(err?.message || "Неуспешно премахване на MFA метода.");
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const finish = () => {
    const destination =
      typeof returnTo === "string" &&
      returnTo.startsWith("/") &&
      !returnTo.startsWith("//")
        ? returnTo
        : "/";

    router.replace(destination);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.muted}>Зареждане на настройките...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Двуфакторна автентикация</Text>

      <Text style={styles.description}>
        Управлявай допълнителните методи за защита на своя профил.
      </Text>

      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!message && <Text style={styles.success}>{message}</Text>}

      {selected ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {selected.factorType === "totp"
              ? "Потвърди с Authenticator приложение"
              : "Потвърди с SMS"}
          </Text>

          <Text style={styles.description}>
            Потвърди самоличността си, преди да премахнем този метод.
          </Text>

          <TextInput
            value={code}
            onChangeText={(value) =>
              setCode(value.replace(/\D/g, "").slice(0, 8))
            }
            placeholder="Код за потвърждение"
            placeholderTextColor={COLORS.muted}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={8}
            style={styles.input}
          />

          <Pressable
            onPress={confirmDisable}
            disabled={busy || !challengeId || code.length < 6}
            style={[
              styles.primaryButton,
              (busy || !challengeId || code.length < 6) &&
                styles.disabled,
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#111111" />
            ) : (
              <Text style={styles.primaryText}>Потвърди и премахни</Text>
            )}
          </Pressable>

          <Pressable
            onPress={cancelDisable}
            disabled={busy}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryText}>Отказ</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {factors.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Няма добавени методи</Text>
              <Text style={styles.description}>
                Все още няма регистрирани MFA методи за този профил.
              </Text>
            </View>
          ) : (
            factors.map((factor) => {
              const verified = factor.status === "verified";

              return (
                <View key={factor.id} style={styles.card}>
                  <View style={styles.factorHeader}>
                    <Text style={styles.cardTitle}>
                      {factor.factorType === "totp"
                        ? "Authenticator приложение"
                        : "SMS удостоверяване"}
                    </Text>

                    <Text
                      style={[
                        styles.status,
                        verified ? styles.active : styles.inactive,
                      ]}
                    >
                      {verified ? "Активен" : "Непотвърден"}
                    </Text>
                  </View>

                  {factor.factorType === "phone" && factor.phone ? (
                    <Text style={styles.muted}>{factor.phone}</Text>
                  ) : null}

                  <Pressable
                    onPress={() => startDisable(factor)}
                    disabled={busy || !verified}
                    style={[
                      styles.removeButton,
                      !verified && styles.disabled,
                    ]}
                  >
                    <Text style={styles.removeText}>
                      Премахни метода
                    </Text>
                  </Pressable>
                </View>
              );
            })
          )}

          <Pressable
            onPress={() => router.push("/mfa-setup")}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryText}>Добави нов метод</Text>
          </Pressable>
        </>
      )}

      <Pressable onPress={finish} style={styles.doneButton}>
        <Text style={styles.secondaryText}>Готово</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flexGrow: 1,
    padding: 22,
    justifyContent: "center",
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 12,
  },
  description: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 18,
  },
  muted: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 8,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },
  factorHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  status: {
    fontSize: 12,
    fontWeight: "600",
  },
  active: {
    color: "#4ADE80",
  },
  inactive: {
    color: COLORS.muted,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    color: COLORS.white,
    textAlign: "center",
    fontSize: 20,
    letterSpacing: 6,
    marginVertical: 16,
  },
  primaryButton: {
    minHeight: 48,
    backgroundColor: COLORS.gold,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    marginTop: 10,
  },
  primaryText: {
    color: "#111111",
    fontWeight: "700",
    fontSize: 14,
  },
  secondaryButton: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  secondaryText: {
    color: COLORS.white,
    fontWeight: "600",
  },
  removeButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 14,
  },
  removeText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: "600",
  },
  doneButton: {
    alignItems: "center",
    padding: 16,
    marginTop: 8,
  },
  error: {
    color: COLORS.danger,
    fontSize: 13,
    marginBottom: 12,
  },
  success: {
    color: "#4ADE80",
    fontSize: 13,
    marginBottom: 12,
  },
  disabled: {
    opacity: 0.45,
  },
});
