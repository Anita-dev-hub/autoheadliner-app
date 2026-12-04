
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { AlertTriangle, Lock } from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import { AuthLayout } from "@/components/auth/AuthLayout";
import {
  AuthError,
  AuthLink,
  SubmitButton,
} from "@/components/auth/parts";

const COLORS = {
  primary: "#D6A75C",
  background: "#22252B",
  text: "#FFFFFF",
  muted: "#A1A1AA",
  border: "#3F3F46",
  danger: "#F87171",
};

export function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      try {
        const { data, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (mounted) {
          setHasRecoverySession(Boolean(data.session));
        }
      } catch {
        if (mounted) {
          setHasRecoverySession(false);
        }
      } finally {
        if (mounted) {
          setChecking(false);
        }
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setHasRecoverySession(true);
        setError("");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function submit() {
    setError("");

    if (password.length < 8 || !/\d/.test(password)) {
      setError(
        "Паролата трябва да е поне 8 символа и да съдържа поне една цифра."
      );
      return;
    }

    if (password !== confirm) {
      setError("Паролите не съвпадат.");
      return;
    }

    if (!hasRecoverySession) {
      setError(
        "Линкът за възстановяване е невалиден или е изтекъл. Заявете нов."
      );
      return;
    }

    setBusy(true);

    try {
      const { error: updateError } =
        await supabase.auth.updateUser({
          password,
        });

      if (updateError) {
        throw updateError;
      }

      const { error: signOutError } =
        await supabase.auth.signOut();

      if (signOutError) {
        throw signOutError;
      }

      router.replace("/login");
    } catch (err) {
      setError(
        err?.message || "Паролата не беше сменена."
      );
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <AuthLayout
        icon={Lock}
        title="Нова парола"
        subtitle="Проверяваме линка за възстановяване"
      >
        <View style={styles.loading}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />
        </View>
      </AuthLayout>
    );
  }

  if (!hasRecoverySession) {
    return (
      <AuthLayout
        icon={AlertTriangle}
        title="Невалиден линк"
        subtitle="Линкът за смяна на парола липсва или е изтекъл"
      >
        <View style={styles.container}>
          <Text style={styles.description}>
            Линкът за възстановяване не е активен. Заявете нов имейл
            за смяна на паролата.
          </Text>

          <AuthLink to="/forgot-password">
            Заяви нов линк
          </AuthLink>
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={Lock}
      title="Нова парола"
      subtitle="Въведете новата си парола"
    >
      <View style={styles.container}>
        <AuthError>{error}</AuthError>

        <View style={styles.field}>
          <Text style={styles.label}>Нова парола</Text>

          <View style={styles.inputWrapper}>
            <Lock size={18} color={COLORS.muted} />

            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Нова парола"
              placeholderTextColor={COLORS.muted}
              secureTextEntry
              autoComplete="new-password"
              textContentType="newPassword"
              editable={!busy}
            />
          </View>

          <Text style={styles.helper}>
            Минимум 8 символа и поне една цифра.
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Повторете паролата</Text>

          <View style={styles.inputWrapper}>
            <Lock size={18} color={COLORS.muted} />

            <TextInput
              style={styles.input}
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Повторете паролата"
              placeholderTextColor={COLORS.muted}
              secureTextEntry
              autoComplete="new-password"
              textContentType="newPassword"
              editable={!busy}
            />
          </View>
        </View>

        <SubmitButton
          busy={busy}
          busyLabel="Запазване..."
          disabled={busy}
          onPress={submit}
        >
          Запази паролата
        </SubmitButton>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 18,
  },
  loading: {
    paddingVertical: 30,
    alignItems: "center",
  },
  description: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  field: {
    gap: 8,
  },
  label: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "500",
  },
  inputWrapper: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    minHeight: 46,
    color: COLORS.text,
    fontSize: 15,
    paddingVertical: 8,
  },
  helper: {
    color: COLORS.muted,
    fontSize: 12,
  },
});
