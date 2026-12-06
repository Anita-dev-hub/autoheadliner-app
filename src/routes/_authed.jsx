
import React from "react";
import { Stack } from "expo-router";

import AuthGate from "@/components/auth/AuthGate";
import AppShell from "@/components/AppShell";

export default function AuthedLayout() {
  return (
    <AuthGate>
      <AppShell>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            contentStyle: {
              backgroundColor: "#0D0F12",
            },
          }}
        />
      </AppShell>
    </AuthGate>
  );
}
