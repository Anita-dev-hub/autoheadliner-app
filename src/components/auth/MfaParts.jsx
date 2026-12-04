
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Switch,
  Text,
  TextInput,
  View,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import {
  Check,
  Copy,
  ShieldCheck,
} from "lucide-react-native";
import * as Clipboard from "expo-clipboard";

import { safeReturnTo } from "@/lib/authReturnTo";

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

export function MfaScreen({ children }) {
  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        {children}
      </View>
    </View>
  );
}

export function MfaHeader({ title, description }) {
  return (
    <View style={styles.header}>
      <View style={styles.iconContainer}>
        <ShieldCheck size={28} color={COLORS.gold} />
      </View>

      <Text style={styles.headerTitle}>
        {title || "Защита на профила"}
      </Text>

      {!!description && (
        <Text style={styles.headerDescription}>
          {description}
        </Text>
      )}
    </View>
  );
}

export function MfaNotice({
  error,
  signInPath = "/login",
}) {
  const router = useRouter();

  if (!error) return null;

  const message =
    typeof error === "string"
      ? error
      : error.message || "Неуспешна проверка. Опитай отново.";

  return (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>
        {error?.mustSignInAgain
          ? "Сесията ти е изтекла. Влез отново."
          : message}
      </Text>

      {error?.mustSignInAgain && (
        <Pressable
          onPress={() =>
            router.replace({
              pathname: signInPath,
              params: {
                returnTo: safeReturnTo(),
              },
            })
          }
        >
          <Text style={styles.noticeLink}>
            Влез отново
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export function CodeField({
  label = "Въведи 6-цифрения код",
  value,
  onChange,
  onComplete,
  hasError = false,
}) {
  const completed = useRef(false);

  const handleChange = (nextValue) => {
    const next = nextValue.replace(/\D/g, "").slice(0, 6);

    onChange?.(next);

    if (next.length === 6 && !completed.current) {
      completed.current = true;
      onComplete?.(next);
    }

    if (next.length < 6) {
      completed.current = false;
    }
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        placeholder="000000"
        placeholderTextColor={COLORS.muted}
        style={[
          styles.codeInput,
          hasError && styles.inputError,
        ]}
      />
    </View>
  );
}

export function ResendLine({
  cooldown = 0,
  disabled = false,
  onResend,
  error,
}) {
  return (
    <View style={styles.resendContainer}>
      <View style={styles.resendRow}>
        <Text style={styles.helper}>
          Не получи код?
        </Text>

        {cooldown > 0 ? (
          <Text style={styles.helper}>
            Изпрати отново след {cooldown}s
          </Text>
        ) : (
          <Pressable
            onPress={onResend}
            disabled={disabled}
          >
            <Text
              style={[
                styles.link,
                disabled && styles.disabled,
              ]}
            >
              Изпрати отново
            </Text>
          </Pressable>
        )}
      </View>

      {!!error && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

export const INVALID_PHONE =
  "Невалиден телефонен номер. Провери номера и опитай отново.";

export function isPlausiblePhone(fullPhone) {
  const digits = String(fullPhone || "").replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function PhoneField({
  countryCode,
  onCountryCodeChange,
  phoneNumber,
  onPhoneNumberChange,
  error,
  onSubmit,
}) {
  const [touched, setTouched] = useState(false);

  const invalid =
    touched &&
    phoneNumber.length >= 4 &&
    !isPlausiblePhone(`${countryCode}${phoneNumber}`);

  const message = error || (invalid ? INVALID_PHONE : "");

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        Телефонен номер
      </Text>

      <View style={styles.phoneRow}>
        <TextInput
          value={countryCode}
          onChangeText={onCountryCodeChange}
          placeholder="+359"
          placeholderTextColor={COLORS.muted}
          keyboardType="phone-pad"
          style={styles.countryCode}
          maxLength={5}
        />

        <TextInput
          value={phoneNumber}
          onChangeText={(value) => {
            onPhoneNumberChange(
              value.replace(/\D/g, "").slice(0, 15)
            );
            setTouched(true);
          }}
          onSubmitEditing={onSubmit}
          placeholder="Телефонен номер"
          placeholderTextColor={COLORS.muted}
          keyboardType="phone-pad"
          autoComplete="tel"
          style={[
            styles.phoneInput,
            message && styles.inputError,
          ]}
        />
      </View>

      {message ? (
        <Text style={styles.error}>
          {message}
        </Text>
      ) : (
        <Text style={styles.helper}>
          Въведи номера с международен код.
        </Text>
      )}
    </View>
  );
}

export function CopyKeyButton({
  text,
  wide = false,
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!text) return;

    try {
      await Clipboard.setStringAsync(
        text.replace(/\s/g, "")
      );
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Pressable
      onPress={copy}
      style={[
        styles.copyButton,
        wide && styles.copyButtonWide,
      ]}
    >
      {copied ? (
        <Check size={18} color={COLORS.success} />
      ) : (
        <Copy size={18} color={COLORS.gold} />
      )}

      <Text style={styles.copyText}>
        {copied ? "Копирано" : wide ? "Копирай ключа" : "Копирай"}
      </Text>
    </Pressable>
  );
}

export function RememberDevice({
  checked,
  onChange,
}) {
  return (
    <View style={styles.rememberRow}>
      <Switch
        value={checked}
        onValueChange={onChange}
        trackColor={{
          false: COLORS.border,
          true: COLORS.gold,
        }}
        thumbColor={COLORS.white}
      />

      <Text style={styles.helper}>
        Запомни това устройство за 30 дни
      </Text>
    </View>
  );
}

export function useCooldown() {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return undefined;

    const timer = setTimeout(() => {
      setLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [left]);

  return [left, setLeft];
}

export function isTouchDevice() {
  return true;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 480,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 22,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: "#29241B",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "700",
    textAlign: "center",
  },
  headerDescription: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 8,
  },
  notice: {
    backgroundColor: "#351C20",
    borderRadius: 10,
    padding: 13,
    marginBottom: 16,
  },
  noticeText: {
    color: COLORS.danger,
    fontSize: 13,
    textAlign: "center",
  },
  noticeLink: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "700",
    marginTop: 8,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    color: COLORS.muted,
    fontSize: 13,
    marginBottom: 10,
    textAlign: "center",
  },
  codeInput: {
    height: 54,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    color: COLORS.white,
    fontSize: 23,
    letterSpacing: 10,
    textAlign: "center",
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  resendContainer: {
    alignItems: "center",
    marginVertical: 12,
  },
  resendRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
  },
  helper: {
    color: COLORS.muted,
    fontSize: 13,
  },
  link: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: "700",
  },
  error: {
    color: COLORS.danger,
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  phoneRow: {
    flexDirection: "row",
    gap: 8,
  },
  countryCode: {
    width: 82,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    color: COLORS.white,
    paddingHorizontal: 10,
    textAlign: "center",
  },
  phoneInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    color: COLORS.white,
    paddingHorizontal: 12,
  },
  copyButton: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
  },
  copyButtonWide: {
    width: "100%",
    marginTop: 10,
  },
  copyText: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: "600",
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginVertical: 14,
  },
  disabled: {
    opacity: 0.45,
  },
});
