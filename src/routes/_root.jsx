
import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/lib/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import DefaultCatchBoundary from "@/components/DefaultCatchBoundary";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" backgroundColor="#0D0F12" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            contentStyle: {
              backgroundColor: "#0D0F12",
            },
          }}
          ErrorBoundary={DefaultCatchBoundary}
        />
        <Toaster />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
