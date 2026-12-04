
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Lock, LogIn, Mail } from "lucide-react-native";
import { router } from "expo-router";

import { supabase } from "@/api/Client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { GoogleIcon } from "@/components/auth/GoogleIcon";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Моля, въведете имейл и парола.");
      return;
    }

    setBusy(true);

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

      if (loginError) {
        throw loginError;
      }

      router.replace("/");
    } catch (err) {
      setError(
        err?.message === "Invalid login credentials"
          ? "Невалиден имейл или парола."
          : err?.message || "Възникна грешка при входа."
      );
    } finally {
      setBusy(false);
    }
  }

  async function googleLogin() {
    setError(
      "Google входът ще бъде активиран след настройката на Supabase OAuth."
    );
  }

  return (
    <AuthLayout
      icon={LogIn}
      title="Добре дошли"
      subtitle="Влезте в профила си в AutoRoof"
    >
      <View style={styles.container}>
        <Pressable style={styles.googleButton} onPress={googleLogin}>
          <GoogleIcon size={20} />
          <Text style={styles.googleText}>Продължи с Google</Text>
        </Pressable>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ИЛИ</Text>
          <View style={styles.dividerLine} />
        </View>

        {!!error && (
          <Text style={styles.error}>{error}</Text>
        )}

        <Text style={styles.label}>Имейл</Text>

        <View style={styles.inputContainer}>
          <Mail size={18} color="#999999" />
          <TextInput
            style={styles.input}
            placeholder="ime@primer.bg"
            placeholderTextColor="#888888"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            editable={!busy}
            returnKeyType="next"
          />
        </View>

        <View style={styles.passwordHeader}>
          <Text style={styles.label}>Парола</Text>

          <Pressable
            onPress={() => router.push("/forgot-password")}
          >
            <Text style={styles.forgotText}>Забравена парола?</Text>
          </Pressable>
        </View>

        <View style={styles.inputContainer}>
          <Lock size={18} color="#999999" />
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#888888"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            editable={!busy}
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        </View>

        <Pressable
          style={[styles.submitButton, busy && styles.disabledButton]}
          onPress={submit}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#111111" />
          ) : (
            <Text style={styles.submitText}>Вход</Text>
          )}
        </Pressable>

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Нямате профил? </Text>
          <Pressable onPress={() => router.push("/register")}>
            <Text style={styles.registerLink}>Регистрация</Text>
          </Pressable>
        </View>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 12,
  },
  googleButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#444444",
    borderRadius: 10,
    backgroundColor: "#191919",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#383838",
  },
  dividerText: {
    color: "#888888",
    fontSize: 11,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  inputContainer: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#343434",
    borderRadius: 10,
    backgroundColor: "#191919",
  },
  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 15,
    paddingVertical: 12,
  },
  passwordHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  forgotText: {
    color: "#D6A75C",
    fontSize: 12,
  },
  submitButton: {
    minHeight: 50,
    borderRadius: 10,
    backgroundColor: "#D6A75C",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitText: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "700",
  },
  error: {
    color: "#FF7777",
    fontSize: 13,
  },
  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },
  registerText: {
    color: "#AAAAAA",
    fontSize: 13,
  },
  registerLink: {
    color: "#D6A75C",
    fontSize: 13,
    fontWeight: "600",
  },
});
