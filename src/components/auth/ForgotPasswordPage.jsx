
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { ArrowLeft, Mail } from "lucide-react-native";
import { router } from "expo-router";

import { supabase } from "@/api/Client";
import { AuthLayout } from "@/components/auth/AuthLayout";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Моля, въведете имейл адрес.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: "autor oof://reset-password",
        });

      // Не разкриваме дали имейлът е регистриран.
      // Показваме общо съобщение независимо от резултата.
      if (resetError) {
        console.warn("Password reset request:", resetError.message);
      }

      setSent(true);
    } catch (err) {
      console.warn("Password reset request failed:", err);
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      icon={Mail}
      title="Нова парола"
      subtitle="Ще изпратим линк за възстановяване"
    >
      {sent ? (
        <Text style={styles.message}>
          Ако съществува профил с този имейл, ще получите линк за смяна на
          паролата.
        </Text>
      ) : (
        <View style={styles.form}>
          <Text style={styles.label}>Имейл адрес</Text>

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
              returnKeyType="send"
              onSubmitEditing={submit}
            />
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={[styles.submitButton, busy && styles.disabledButton]}
            onPress={submit}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#111111" />
            ) : (
              <Text style={styles.submitText}>Изпрати линк</Text>
            )}
          </Pressable>
        </View>
      )}

      <Pressable
        style={styles.backButton}
        onPress={() => router.replace("/login")}
      >
        <ArrowLeft size={15} color="#D6A75C" />
        <Text style={styles.backText}>Обратно към входа</Text>
      </Pressable>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    width: "100%",
    gap: 12,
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
  message: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  error: {
    color: "#FF7777",
    fontSize: 13,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 24,
  },
  backText: {
    color: "#D6A75C",
    fontSize: 14,
  },
});
