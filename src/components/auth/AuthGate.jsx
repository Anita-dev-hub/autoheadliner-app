
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { router, useSegments } from "expo-router";

import { supabase } from "@/lib/supabase";

const COLORS = {
  background: "#0D0F12",
  surface: "#171A1F",
  text: "#FFFFFF",
  muted: "#A6A6A6",
  gold: "#D6A75C",
  danger: "#E57373",
};

export default function AuthGate({ children }) {
  const segments = useSegments();

  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      try {
        setStatus("loading");
        setErrorMessage("");

        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (!mounted) return;

        if (!session) {
          setStatus("signed_out");
          return;
        }

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!mounted) return;

        if (!user) {
          setStatus("signed_out");
          return;
        }

        setStatus("authenticated");
      } catch (error) {
        if (!mounted) return;

        console.error("AuthGate error:", error);

        setErrorMessage(
          error?.message || "Възникна проблем при проверката на профила."
        );

        setStatus("error");
      }
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "SIGNED_OUT" || !session) {
        setStatus("signed_out");
      } else if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        setStatus("authenticated");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (status === "signed_out") {
      router.replace("/login");
    }
  }, [status]);

  if (status === "loading" || status === "signed_out") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.loadingText}>
          Проверка на профила...
        </Text>
      </View>
    );
  }

  if (status === "error") {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Неуспешна проверка
        </Text>

        <Text style={styles.errorMessage}>
          {errorMessage}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => {
            setStatus("loading");

            (async () => {
              try {
                const {
                  data: { session },
                  error,
                } = await supabase.auth.getSession();

                if (error) throw error;

                if (!session) {
                  setStatus("signed_out");
                  return;
                }

                const {
                  data: { user },
                  error: userError,
                } = await supabase.auth.getUser();

                if (userError) throw userError;

                setStatus(user ? "authenticated" : "signed_out");
              } catch (retryError) {
                setErrorMessage(
                  retryError?.message ||
                    "Моля, опитайте отново."
                );
                setStatus("error");
              }
            })();
          }}
        >
          <Text style={styles.retryText}>
            Опитай отново
          </Text>
        </Pressable>
      </View>
    );
  }

  if (status === "authenticated") {
    return <>{children}</>;
  }

  return null;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 16,
  },
  errorTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
  },
  errorMessage: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  retryButton: {
    marginTop: 24,
    paddingHorizontal: 26,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: COLORS.gold,
  },
  retryText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "700",
  },
});
