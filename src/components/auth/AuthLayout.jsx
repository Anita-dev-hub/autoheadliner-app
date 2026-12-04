
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

const COLORS = {
  background: "#0D0F12",
  card: "#171A1F",
  border: "rgba(255,255,255,0.09)",
  text: "#FFFFFF",
  muted: "#A6A6A6",
  gold: "#D6A75C",
  goldText: "#0D0F12",
};

export function AuthLayout({
  icon: Icon,
  title,
  subtitle,
  footer,
  children,
}) {
  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.heading}>
            <Text style={styles.logo}>
              Auto<Text style={styles.logoAccent}>Roof</Text>
            </Text>

            {Icon ? (
              <View style={styles.iconContainer}>
                <Icon
                  size={28}
                  color={COLORS.goldText}
                />
              </View>
            ) : null}

            <Text style={styles.title}>{title}</Text>

            {subtitle ? (
              <Text style={styles.subtitle}>{subtitle}</Text>
            ) : null}
          </View>

          <View style={styles.card}>
            {children}
          </View>

          {footer ? (
            <Text style={styles.footer}>{footer}</Text>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 36,
  },
  container: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
  },
  heading: {
    alignItems: "center",
    marginBottom: 28,
  },
  logo: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 5,
    textTransform: "uppercase",
    marginBottom: 28,
  },
  logoAccent: {
    color: COLORS.gold,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: COLORS.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 29,
    fontWeight: "500",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    marginTop: 9,
    lineHeight: 21,
  },
  card: {
    width: "100%",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 22,
  },
  footer: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 24,
    lineHeight: 20,
  },
});
