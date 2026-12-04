
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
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

function safeReturnTo(value) {
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//")
  ) {
    return value;
  }

  return "/";
}

export function MfaFlow({ returnTo = "/", onDone }) {
  const [factors, setFactors] = useState([]);
  const [selectedFactor, setSelectedFactor] = useState(null);
  const [code, setCode] = useState("");
  const [challengeId, setChallengeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadFactors = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: factorsError } =
        await supabase.auth.mfa.listFactors();

      if (factorsError) throw factorsError;

      const availableFactors = [
        ...(data?.totp || []).map((factor) => ({
          ...factor,
          factorType: "totp",
        })),
        ...(data?.phone || []).map((factor) => ({
          ...factor,
          factorType: "phone",
        })),
      ].filter((factor) => factor.status === "verified");

      setFactors(availableFactors);

      if (availableFactors.length > 0) {
        setSelectedFactor(availableFactors[0]);
      }
    } catch (err) {
      setError(err?.message || "Неуспешно зареждане на MFA методите.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFactors();
  }, [loadFactors]);

  const sendPhoneCode = async () => {
    if (!selectedFactor || selectedFactor.factorType !== "phone") {
      return;
    }

    setSending(true);
    setError("");
    setMessage("");

    try {
      const { data, error: challengeError } =
        await supabase.auth.mfa.challenge({
          factorId: selectedFactor.id,
        });

      if (challengeError) throw challengeError;

      setChallengeId(data.id);
      setMessage("Кодът за потвърждение беше изпратен.");
    } catch (err) {
      setError(err?.message || "Неуспешно изпращане на кода.");
    } finally {
      setSending(false);
    }
  };

  const verifyCode = async () => {
    if (!selectedFactor || code.trim().length < 6 || busy) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      let activeChallengeId = challengeId;

      if (selectedFactor.factorType === "totp" || !activeChallengeId) {
        const { data, error: challengeError } =
          await supabase.auth.mfa.challenge({
            factorId: selectedFactor.id,
          });

        if (challengeError) throw challengeError;

        activeChallengeId = data.id;
      }

      const { error: verifyError } =
        await supabase.auth.mfa.verify({
          factorId: selectedFactor.id,
          challengeId: activeChallengeId,
          code: code.trim(),
        });

      if (verifyError) throw verifyError;

      setCode("");
      setChallengeId(null);

      if (onDone) {
        await onDone();
      } else {
        router.replace(safeReturnTo(returnTo));
      }
    } catch (err) {
      setError(err?.message || "Кодът е невалиден. Опитай отново.");
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const selectFactor = (factor) => {
    setSelectedFactor(factor);
    setCode("");
    setChallengeId(null);
    setError("");
    setMessage("");
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.loadingText}>Зареждане на MFA...</Text>
      </View>
    );
  }

  if (factors.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>MFA не е настроено</Text>
        <Text style={styles.description}>
          Няма активен метод за двуфакторна автентикация към този профил.
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={styles.secondaryButton}
          onPress={loadFactors}
        >
          <Text style={styles.secondaryButtonText}>Опитай отново</Text>
        </Pressable>
      </View>
    );
  }

  const isPhone = selectedFactor?.factorType === "phone";

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Потвърди самоличността си</Text>

        <Text style={styles.description}>
          Въведи кода от втория си метод за удостоверяване.
        </Text>

        {factors.length > 1 && (
          <View style={styles.factorList}>
            <Text style={styles.label}>Избери метод</Text>

            {factors.map((factor) => {
              const selected = selectedFactor?.id === factor.id;

              return (
                <Pressable
                  key={factor.id}
                  onPress={() => selectFactor(factor)}
                  style={[
                    styles.factorButton,
                    selected && styles.factorButtonSelected,
                  ]}
                >
                  <Text style={styles.factorText}>
                    {factor.factorType === "totp"
                      ? "Authenticator приложение"
                      : `SMS ${factor.phone || ""}`}
                  </Text>

                  {selected && (
                    <Text style={styles.selectedMark}>✓</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        {isPhone ? (
          <View style={styles.phoneSection}>
            <Pressable
              style={styles.secondaryButton}
              onPress={sendPhoneCode}
              disabled={sending}
            >
              {sending ? (
                <ActivityIndicator color={COLORS.gold} />
              ) : (
                <Text style={styles.secondaryButtonText}>
                  Изпрати код по SMS
                </Text>
              )}
            </Pressable>
          </View>
        ) : (
          <Text style={styles.helperText}>
            Отвори приложението си за удостоверяване и използвай текущия код.
          </Text>
        )}

        <Text style={styles.label}>Код за потвърждение</Text>

        <TextInput
          value={code}
          onChangeText={(value) =>
            setCode(value.replace(/\D/g, "").slice(0, 8))
          }
          placeholder="Въведи кода"
          placeholderTextColor={COLORS.muted}
          keyboardType="number-pad"
          maxLength={8}
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          style={styles.codeInput}
        />

        {!!message && <Text style={styles.success}>{message}</Text>}
        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable
          style={[
            styles.primaryButton,
            (busy || code.trim().length < 6) && styles.disabled,
          ]}
          onPress={verifyCode}
          disabled={busy || code.trim().length < 6}
        >
          {busy ? (
            <ActivityIndicator color="#111111" />
          ) : (
            <Text style={styles.primaryButtonText}>Потвърди</Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => router.replace("/login")}
          style={styles.backButton}
        >
          <Text style={styles.backText}>Обратно към входа</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    justifyContent: "center",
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
    marginTop: 14,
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
    textAlign: "center",
    marginBottom: 28,
  },
  label: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  factorList: {
    marginBottom: 24,
  },
  factorButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  factorButtonSelected: {
    borderColor: COLORS.gold,
  },
  factorText: {
    color: COLORS.white,
    fontSize: 14,
  },
  selectedMark: {
    color: COLORS.gold,
    fontWeight: "700",
  },
  helperText: {
    color: COLORS.muted,
    fontSize: 13,
    marginBottom: 20,
    textAlign: "center",
  },
  phoneSection: {
    marginBottom: 20,
  },
  codeInput: {
    height: 54,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    color: COLORS.white,
    fontSize: 22,
    letterSpacing: 8,
    textAlign: "center",
    marginBottom: 16,
  },
  primaryButton: {
    height: 50,
    backgroundColor: COLORS.gold,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  primaryButtonText: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryButton: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  secondaryButtonText: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: "600",
  },
  disabled: {
    opacity: 0.5,
  },
  error: {
    color: COLORS.danger,
    fontSize: 13,
    marginBottom: 12,
    textAlign: "center",
  },
  success: {
    color: "#4ADE80",
    fontSize: 13,
    marginBottom: 12,
    textAlign: "center",
  },
  backButton: {
    alignItems: "center",
    marginTop: 24,
  },
  backText: {
    color: COLORS.muted,
    fontSize: 13,
  },
});
