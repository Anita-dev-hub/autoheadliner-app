
import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { AlertCircle } from "lucide-react-native";

import CustomButton from "@/components/CustomButton";

export function DefaultCatchBoundary({ error, resetErrorBoundary }) {
  const router = useRouter();

  const handleRetry = () => {
    if (resetErrorBoundary) {
      resetErrorBoundary();
    } else {
      router.replace("/");
    }
  };

  const handleHome = () => {
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <AlertCircle size={32} color="#D6A75C" />
      </View>

      <Text style={styles.title}>
        Възникна неочаквана грешка
      </Text>

      <Text style={styles.description}>
        Нещо не се получи. Моля, опитай отново.
      </Text>

      {__DEV__ && error?.message ? (
        <Text style={styles.debugText}>
          {error.message}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <CustomButton
          variant="outline"
          fullWidth
          onPress={handleRetry}
        >
          Опитай отново
        </CustomButton>

        <CustomButton
          variant="primary"
          fullWidth
          onPress={handleHome}
        >
          Начало
        </CustomButton>
      </View>
    </View>
  );
}

export default DefaultCatchBoundary;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 400,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 48,
    backgroundColor: "#0D0F12",
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(214,167,92,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "700",
    textAlign: "center",
  },
  description: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
  },
  debugText: {
    color: "#EF8F8F",
    fontSize: 11,
    marginTop: 16,
    textAlign: "center",
  },
  actions: {
    width: "100%",
    maxWidth: 280,
    gap: 12,
    marginTop: 28,
  },
});
