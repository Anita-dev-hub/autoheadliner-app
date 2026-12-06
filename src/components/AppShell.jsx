
import React from "react";
import {
  View,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomNav from "@/components/BottomNav";

export default function AppShell({ children }) {
  return (
    <SafeAreaView
      style={styles.container}
      edges={["bottom"]}
    >
      <View style={styles.shell}>
        <View
          pointerEvents="none"
          style={styles.topGlow}
        />

        <View style={styles.content}>
          {children}
        </View>

        <BottomNav />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0F12",
  },
  shell: {
    flex: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    backgroundColor: "#0D0F12",
    overflow: "hidden",
    position: "relative",
  },
  topGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 288,
    backgroundColor: "rgba(197,164,109,0.07)",
  },
  content: {
    flex: 1,
    paddingBottom: 112,
  },
});

