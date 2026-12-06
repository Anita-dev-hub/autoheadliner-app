
import React from "react";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/components/ui/toast";

export function Toaster() {
  return (
    <Toast
      config={toastConfig}
      position="top"
      visibilityTime={3500}
      topOffset={50}
    />
  );
}
