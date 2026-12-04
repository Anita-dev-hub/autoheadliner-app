
import React, { useEffect, useRef, useState } from "react";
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
import * as Clipboard from "expo-clipboard";
import { supabase } from "@/api/Client";

const COLORS = {
  background: "#0D0F12",
  card: "#17191D",
  gold: "#D6A75C",
  white: "#FFFFFF",
  muted: "#A1A1AA",
  border: "#3F3F46",
  danger: "#F87171",
  success: "#4ADE80",
};

export function MfaMethodSetup({
  method,
  onDone,
  onBack,
}) {
  const [step, setStep] = useState("start");
  const [factorId, setFactorId] = useState(null);
  const [secret, setSecret] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [challengeId, setChallengeId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const started = useRef(false);

  const isTotp = method === "totp";
  const isSms = method === "sms";

  useEffect(() => {
    if (!isTotp || started.current) return;

    started.current = true;

    const startTotp = async () => {
      setBusy(true);
      setError("");

      try {
        const { data, error: enrollError } =
          await supabase.auth.mfa.enroll({
            factorType: "totp",
            friendlyName: "AutoRoof authenticator",
          });

        if (enrollError) throw enrollError;

        setFactorId(data.id);
        setSecret(data.totp.secret);
      } catch (err) {
        setError(
          err?.message || "Неуспешно създаване на TOTP метод."
        );
      } finally {
        setBusy(false);
      }
    };

    startTotp();
  }, [isTotp]);

  const copySecret = async () => {
    if (!secret) return;

    await Clipboard.setStringAsync(secret);
    setCopied(true);
    setMessage("Секретният ключ е копиран.");
  };

  const startSms = async () => {
    const normalizedPhone = phone.trim();

    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setError(
        "Въведи валиден международен номер, например +359XXXXXXXXX."
      );
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { data, error: enrollError } =
        await supabase.auth.mfa.enroll({
          factorType: "phone",
          phone: normalizedPhone,
        });

      if (enrollError) throw enrollError;

      setFactorId(data.id);

      const { data: challengeData, error: challengeError } =
        await supabase.auth.mfa.challenge({
          factorId: data.id,
        });

      if (challengeError) throw challengeError;

      setChallengeId(challengeData.id);
      setStep("code");
      setMessage("Кодът за потвърждение беше изпратен.");
    } catch (err) {
      setError(
        err?.message || "Неуспешно изпращане на SMS код."
      );
    } finally {
      setBusy(false);
    }
  };

  const startTotpVerification = async () => {
    if (!factorId) return;

    setBusy(true);
    setError("");

    try {
      const { data, error: challengeError } =
        await supabase.auth.mfa.challenge({
          factorId,
        });

      if (challengeError) throw challengeError;

      setChallengeId(data.id);
      setStep("code");
    } catch (err) {
      setError(
        err?.message || "Неуспешно стартиране на проверката."
      );
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    if (!factorId || !challengeId || code.trim().length < 6 || busy) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { data, error: verifyError } =
        await supabase.auth.mfa.verify({
          factorId,
          challengeId,
          code: code.trim(),
        });

      if (verifyError) throw verifyError;

      if (onDone) {
        await onDone({
          factorId,
          factor: data,
          method,
        });
      }
    } catch (err) {
      setError(
        err?.message || "Невалиден код. Опитай отново."
      );
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const cancelSetup = async () => {
    if (factorId) {
      try {
        await supabase.auth.mfa.unenroll({
          factorId,
        });
      } catch {
        // Best-effort cleanup of an unfinished factor.
      }
    }

    onBack?.();
  };

  if (!isTotp && !isSms) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>
          Неподдържан метод за удостоверяване.
        </Text>
        <Pressable onPress={onBack} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>Назад</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {step === "start" && isTotp && (
          <>
            <Text style={styles.title}>
              Настрой Authenticator приложение
            </Text>

            <Text style={styles.description}>
              Добави нов акаунт в приложението си за удостоверяване
              и въведи показания секретен ключ.
            </Text>

            {busy && (
              <ActivityIndicator
                color={COLORS.gold}
                size="large"
              />
            )}

            {!!secret && (
              <View style={styles.secretCard}>
                <Text style={styles.label}>Секретен ключ</Text>

                <Text selectable style={styles.secret}>
                  {secret}
                </Text>

                <Pressable
                  onPress={copySecret}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryText}>
                    {copied ? "Копирано" : "Копирай ключа"}
                  </Text>
                </Pressable>
              </View>
            )}

            <Text style={styles.helper}>
              Отвори Google Authenticator, Microsoft Authenticator
              или друго съвместимо приложение. Добави акаунт чрез
              въвеждане на ключ и след това се върни тук.
            </Text>

            {!!message && (
              <Text style={styles.success}>{message}</Text>
            )}

            {!!error && (
              <Text style={styles.error}>{error}</Text>
            )}

            <Pressable
              onPress={startTotpVerification}
              disabled={busy || !factorId}
              style={[
                styles.primaryButton,
                (!factorId || busy) && styles.disabled,
              ]}
            >
              <Text style={styles.primaryText}>
                Продължи
              </Text>
            </Pressable>
          </>
        )}

        {step === "start" && isSms && (
          <>
            <Text style={styles.title}>
              Добави телефонен номер
            </Text>

            <Text style={styles.description}>
              Ще изпратим SMS код, за да потвърдим, че номерът
              принадлежи на теб.
            </Text>

            <Text style={styles.label}>
              Телефон с международен код
            </Text>

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+359XXXXXXXXX"
              placeholderTextColor={COLORS.muted}
              keyboardType="phone-pad"
              autoComplete="tel"
              style={styles.input}
            />

            {!!error && (
              <Text style={styles.error}>{error}</Text>
            )}

            <Pressable
              onPress={startSms}
              disabled={busy || phone.trim().length < 8}
              style={[
                styles.primaryButton,
                (busy || phone.trim().length < 8) &&
                  styles.disabled,
              ]}
            >
              {busy ? (
                <ActivityIndicator color="#111111" />
              ) : (
                <Text style={styles.primaryText}>
                  Изпрати код
                </Text>
              )}
            </Pressable>
          </>
        )}

        {step === "code" && (
          <>
            <Text style={styles.title}>
              Потвърди метода
            </Text>

            <Text style={styles.description}>
              {isTotp
                ? "Въведи текущия 6-цифрен код от Authenticator приложението."
                : `Въведи кода, изпратен на ${phone}.`}
            </Text>

            <TextInput
              value={code}
              onChangeText={(value) =>
                setCode(value.replace(/\D/g, "").slice(0, 8))
              }
              placeholder="000000"
              placeholderTextColor={COLORS.muted}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={8}
              style={styles.codeInput}
            />

            {!!message && (
              <Text style={styles.success}>{message}</Text>
            )}

            {!!error && (
              <Text style={styles.error}>{error}</Text>
            )}

            <Pressable
              onPress={verify}
              disabled={busy || code.trim().length < 6}
              style={[
                styles.primaryButton,
                (busy || code.trim().length < 6) &&
                  styles.disabled,
              ]}
            >
              {busy ? (
                <ActivityIndicator color="#111111" />
              ) : (
                <Text style={styles.primaryText}>
                  Потвърди и активирай
                </Text>
              )}
            </Pressable>

            {isSms && (
              <Pressable
                onPress={startSms}
                disabled={busy}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryText}>
                  Изпрати нов код
                </Text>
              </Pressable>
            )}
          </>
        )}

        <Pressable
          onPress={cancelSetup}
          disabled={busy}
          style={styles.backButton}
        >
          <Text style={styles.backText}>Отказ</Text>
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
    padding: 22,
    justifyContent: "center",
  },
  title: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 14,
  },
  description: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 24,
  },
  label: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  secretCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  secret: {
    color: COLORS.gold,
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 1,
    textAlign: "center",
    marginVertical: 14,
  },
  helper: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 20,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    color: COLORS.white,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 18,
  },
  codeInput: {
    height: 58,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    color: COLORS.white,
    fontSize: 24,
    letterSpacing: 9,
    textAlign: "center",
    marginBottom: 18,
  },
  primaryButton: {
    minHeight: 50,
    backgroundColor: COLORS.gold,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    marginTop: 10,
  },
  primaryText: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryButton: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    marginTop: 12,
  },
  secondaryText: {
    color: COLORS.gold,
    fontWeight: "600",
  },
  backButton: {
    alignItems: "center",
    padding: 16,
    marginTop: 12,
  },
  backText: {
    color: COLORS.muted,
    fontSize: 14,
  },
  error: {
    color: COLORS.danger,
    fontSize: 13,
    textAlign: "center",
    marginBottom: 12,
  },
  success: {
    color: COLORS.success,
    fontSize: 13,
    textAlign: "center",
    marginBottom: 12,
  },
  disabled: {
    opacity: 0.45,
  },
});
