
import React, { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

export default function PullToRefresh({
  onRefresh,
  children,
  style,
  contentContainerStyle,
  enabled = true,
}) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    if (refreshing || typeof onRefresh !== "function") return;

    setRefreshing(true);

    try {
      await onRefresh();
    } catch (error) {
      console.warn("Pull-to-refresh failed:", error);
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, refreshing]);

  return (
    <ScrollView
      style={[styles.container, style]}
      contentContainerStyle={contentContainerStyle}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          enabled={enabled}
          tintColor="#D6A75C"
          colors={["#D6A75C"]}
          progressBackgroundColor="#202328"
          title="Обновяване…"
          titleColor="rgba(255,255,255,0.55)"
        />
      }
      keyboardShouldPersistTaps="handled"
      nestedScrollEnabled
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
