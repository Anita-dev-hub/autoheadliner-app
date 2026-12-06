
import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}) {
  return (
    <View style={styles.container}>
      {Icon ? (
        <View style={styles.iconContainer}>
          <Icon
            size={24}
            color="#D6A75C"
            strokeWidth={1.5}
          />
        </View>
      ) : null}

      <Text style={styles.title}>
        {title}
      </Text>

      {description ? (
        <Text style={styles.description}>
          {description}
        </Text>
      ) : null}

      {action ? (
        <View style={styles.action}>
          {action}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    paddingHorizontal: 24,
    paddingVertical: 40,
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  iconContainer: {
    width: 56,
    height: 56,
    marginBottom: 16,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(214,167,92,0.25)",
    backgroundColor: "rgba(214,167,92,0.07)",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
  },
  description: {
    maxWidth: 280,
    marginTop: 8,
    color: "rgba(255,255,255,0.45)",
    fontSize: 12.5,
    lineHeight: 19,
    textAlign: "center",
  },
  action: {
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
