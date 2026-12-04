
import React, { useState } from "react";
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
import { useRouter } from "expo-router";
import {
  Lock,
  Mail,
  Phone,
  User,
  UserPlus,
} from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import { AuthLayout } from "@/components/auth/AuthLayout";
import {
  AuthError,
  AuthLink,
  GoogleButton,
  OrDivider,
  SubmitButton,
} from "@/components/auth/parts";
import {
  passwordSchema,
  profileSchema,
} from "@/lib/validation";
import { safeReturnTo } from "@/lib/authReturnTo";

const COLORS = {
  primary: "#D6A75C",
  background: "#181A1F",
  input: "#22252B",
  text: "#FFFFFF",
  muted: "#A1A1AA",
  border: "#3F3F46",
  danger: "#F87171",
};

function collectErrors(result) {
  const errors = {};

  for (const issue of result.error.issues) {
    const key = issue.path[0];

    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }

  return errors;
}

function FormField({
  label,
  icon: Icon,
  value,
  onChangeText,
  placeholder,
  error,
  ...inputProps
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.inputWrapper, error && styles.inputError]}>
        <Icon size={18} color={COLORS.muted} />

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.muted}
          editable={inputProps.editable !== false}
          {...inputProps}
        />
      </View>

      {error ? (
        <Text style={styles.fieldError}>{error}</Text>
      ) : null}
    </View>
  );
}

export function RegisterPage() {
  const router = useRouter();
  const returnTo = safeReturnTo();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [otpCode, setOtpCode] = useState("");

  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();

  async function register() {
    setError("");
    setNotice("");
    setFieldErrors({});

    const profile = profileSchema.safeParse({
      full_name: fullName.trim(),
      phone: phone.trim(),
      avatar_url: "",
    });

    if (!profile.success) {
      setFieldErrors(collectErrors(profile));
      return;
    }

    const pass = passwordSchema.safeParse(password);

    if (!pass.success) {
      setFieldErrors({
        password: pass.error.issues[0]?.message || "Невалидна парола.",
      });
      return;
    }

    if (password !== confirm) {
      setFieldErrors({
        confirm: "Паролите не съвпадат.",
      });
      return;
    }

    setBusy(true);

    try {
      const { data, error: signUpError } =
        await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              avatar_url: "",
            },
          },
        });

      if (signUpError) {
        throw signUpError;
      }

      if (data.session) {
        router.replace(returnTo);
        return;
      }

      if (!data.user) {
        throw new Error("Регистрацията не беше завършена.");
      }

      setStep("otp");
      setNotice(
        "Изпратихме код за потвърждение на имейл адреса ви."
      );
    } catch (err) {
      setError(
        err?.message || "Регистрацията не беше успешна."
      );
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setError("");
    setNotice("");

    if (!/^\d{6}$/.test(otpCode)) {
      setError("Въведете валиден 6-цифрен код.");
      return;
    }

    setBusy(true);

    try {
      const { data, error: verifyError } =
        await supabase.auth.verifyOtp({
          email: normalizedEmail,
          token: otpCode,
          type: "email",
        });

      if (verifyError) {
        throw verifyError;
      }

      if (!data.session) {
        throw new Error(
          "Имейлът е потвърден, но сесията не беше създадена. Моля, влезте в профила си."
        );
      }

      router.replace(returnTo);
    } catch (err) {
      setError(
        err?.message || "Невалиден код за потвърждение."
      );
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    setNotice("");
    setBusy(true);

    try {
      const { error: resendError } =
        await supabase.auth.resend({
          type: "signup",
          email: normalizedEmail,
        });

      if (resendError) {
        throw resendError;
      }

      setOtpCode("");
      setNotice("Изпратихме нов код на имейла ви.");
    } catch (err) {
      setError(
        err?.message || "Кодът не беше изпратен."
      );
    } finally {
      setBusy(false);
    }
  }

  if (step === "otp") {
    return (
      <AuthLayout
        icon={UserPlus}
        title="Създайте профил"
        subtitle="Потвърдете имейла си"
      >
        <View style={styles.container}>
          <Text style={styles.description}>
            Изпратихме 6-цифрен код на:
          </Text>

          <Text style={styles.emailText}>
            {normalizedEmail}
          </Text>

          <AuthError>{error}</AuthError>

          {notice ? (
            <Text style={styles.notice}>{notice}</Text>
          ) : null}

          <Text style={styles.label}>Код за потвърждение</Text>

          <TextInput
            style={[styles.input, styles.otpInput]}
            value={otpCode}
            onChangeText={(value) =>
              setOtpCode(value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            placeholderTextColor={COLORS.muted}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={6}
            editable={!busy}
          />

          <SubmitButton
            busy={busy}
            busyLabel="Проверка..."
            disabled={busy || otpCode.length !== 6}
            onPress={verify}
          >
            Потвърди имейла
          </SubmitButton>

          <Pressable
            onPress={resend}
            disabled={busy}
            style={styles.resendButton}
          >
            <Text style={styles.authLink}>
              Не получихте код? Изпрати отново
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setStep("form");
              setOtpCode("");
              setError("");
              setNotice("");
            }}
            style={styles.backButton}
          >
            <Text style={styles.mutedText}>
              Назад към регистрацията
            </Text>
          </Pressable>
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Създайте профил"
      subtitle="Регистрация в AutoRoof"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <GoogleButton
            returnTo={returnTo}
            onError={setError}
          />

          <OrDivider />

          <AuthError>{error}</AuthError>

          {notice ? (
            <Text style={styles.notice}>{notice}</Text>
          ) : null}

          <FormField
            label="Име и фамилия"
            icon={User}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Име и фамилия"
            autoComplete="name"
            autoCapitalize="words"
            editable={!busy}
            error={fieldErrors.full_name}
          />

          <FormField
            label="Телефон"
            icon={Phone}
            value={phone}
            onChangeText={setPhone}
            placeholder="Телефонен номер"
            keyboardType="phone-pad"
            autoComplete="tel"
            editable={!busy}
            error={fieldErrors.phone}
          />

          <FormField
            label="Имейл"
            icon={Mail}
            value={email}
            onChangeText={setEmail}
            placeholder="ime@primer.bg"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!busy}
          />

          <FormField
            label="Парола"
            icon={Lock}
            value={password}
            onChangeText={setPassword}
            placeholder="Минимум 8 символа"
            secureTextEntry
            autoComplete="new-password"
            editable={!busy}
            error={fieldErrors.password}
          />

          {!fieldErrors.password ? (
            <Text style={styles.helper}>
              Минимум 8 символа и поне една цифра.
            </Text>
          ) : null}

          <FormField
            label="Повторете паролата"
            icon={Lock}
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Повторете паролата"
            secureTextEntry
            autoComplete="new-password"
            editable={!busy}
            error={fieldErrors.confirm}
          />

          <SubmitButton
            busy={busy}
            busyLabel="Създаване..."
            disabled={busy}
            onPress={register}
          >
            Създай профил
          </SubmitButton>

          <View style={styles.footer}>
            <Text style={styles.mutedText}>
              Вече имате профил?{" "}
            </Text>

            <AuthLink to="/login" returnTo={returnTo}>
              Вход
            </AuthLink>
          </View>
        </View>
      </ScrollView>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 14,
  },
  field: {
    gap: 7,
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
    backgroundColor: COLORS.input,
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
  inputError: {
    borderColor: COLORS.danger,
  },
  fieldError: {
    color: COLORS.danger,
    fontSize: 12,
  },
  helper: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: -8,
  },
  description: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
  },
  emailText: {
    color: COLORS.text,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  otpInput: {
    flex: 0,
    width: "100%",
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    textAlign: "center",
    fontSize: 24,
    letterSpacing: 8,
  },
  notice: {
    color: COLORS.primary,
    fontSize: 13,
    textAlign: "center",
  },
  resendButton: {
    alignItems: "center",
    paddingVertical: 12,
  },
  authLink: {
    color: COLORS.primary,
    fontWeight: "600",
    fontSize: 14,
  },
  backButton: {
    alignItems: "center",
    paddingVertical: 8,
  },
  mutedText: {
    color: COLORS.muted,
    fontSize: 13,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 12,
    marginBottom: 16,
  },
});
