
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";

export function NotFound({ children }) {
  const router = useRouter();

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const goHome = () => {
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.code}>404</Text>

      <Text style={styles.message}>
        {children ?? "Страницата, която търсите, не съществува."}
      </Text>

      <View style={styles.actions}>
        <Pressable
          onPress={goBack}
          style={({ pressed }) => [
            styles.button,
            styles.outlineButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.outlineText}>Назад</Text>
        </Pressable>

        <Pressable
          onPress={goHome}
          style={({ pressed }) => [
            styles.button,
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryText}>Начало</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default NotFound;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    maxWidth: 512,
    width: "100%",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 96,
    gap: 16,
  },
  code: {
    color: "#FFFFFF",
    fontSize: 64,
    fontWeight: "600",
    letterSpacing: -2,
  },
  message: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  button: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    backgroundColor: "transparent",
  },
  primaryButton: {
    backgroundColor: "#D6A75C",
  },
  outlineText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  primaryText: {
    color: "#171717",
    fontSize: 13,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
});
