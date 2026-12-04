
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  StyleSheet,
} from "react-native";
import { Link } from "expo-router";
import { signInWithProvider } from "@/lib/authMfaFlow";
import { GoogleIcon } from "./GoogleIcon";

const COLORS = {
  primary: "#D6A75C",
  text: "#FFFFFF",
  muted: "#A1A1AA",
  danger: "#F87171",
  border: "#3F3F46",
};

export function AuthError({ children }) {
  if (!children) return null;

  return (
    <View
      accessibilityRole="alert"
      style={styles.error}
    >
      <Text style={styles.errorText}>{children}</Text>
    </View>
  );
}

export function SubmitButton({
  busy = false,
  busyLabel = "Моля, изчакайте...",
  children,
  onPress,
  disabled = false,
  ...props
}) {
  return (
    <Pressable
      {...props}
      onPress={onPress}
      disabled={busy || disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.submitButton,
        (busy || disabled) && styles.disabled,
        pressed && !busy && !disabled && styles.pressed,
      ]}
    >
      {busy ? (
        <View style={styles.buttonContent}>
          <ActivityIndicator color="#111111" size="small" />
          <Text style={styles.submitText}>{busyLabel}</Text>
        </View>
      ) : (
        <Text style={styles.submitText}>{children}</Text>
      )}
    </Pressable>
  );
}

export function GoogleButton({
  returnTo,
  onError,
  disabled = false,
}) {
  const [busy, setBusy] = React.useState(false);

  const handleGoogleSignIn = async () => {
    if (busy || disabled) return;

    setBusy(true);

    try {
      await signInWithProvider("google", returnTo);
    } catch (error) {
      onError?.(
        error?.message || "Влизането с Google не е възможно."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      onPress={handleGoogleSignIn}
      disabled={busy || disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.googleButton,
        pressed && styles.pressed,
        (busy || disabled) && styles.disabled,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={COLORS.text} />
      ) : (
        <>
          <GoogleIcon size={20} />
          <Text style={styles.googleText}>Продължи с Google</Text>
        </>
      )}
    </Pressable>
  );
}

export function OrDivider() {
  return (
    <View style={styles.dividerContainer}>
      <View style={styles.dividerLine} />
      <Text style={styles.dividerText}>или</Text>
      <View style={styles.dividerLine} />
    </View>
  );
}

export function AuthLink({
  to,
  returnTo,
  children,
  style,
}) {
  const href = returnTo
    ? {
        pathname: to,
        params: { returnTo },
      }
    : to;

  return (
    <Link href={href} asChild>
      <Pressable>
        <Text style={[styles.authLink, style]}>
          {children}
        </Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  error: {
    backgroundColor: "rgba(248,113,113,0.12)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
  },
  submitButton: {
    minHeight: 48,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    marginTop: 8,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  submitText: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "600",
  },
  googleButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  googleText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "500",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  authLink: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.75,
  },
});
