
import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function SectionHeading({
  overline,
  title,
  description,
  action,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        {overline ? (
          <Text style={styles.overline}>
            {overline}
          </Text>
        ) : null}

        <Text style={styles.title}>
          {title}
        </Text>

        {description ? (
          <Text style={styles.description}>
            {description}
          </Text>
        ) : null}
      </View>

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
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  textContainer: {
    flex: 1,
    minWidth: 0,
  },
  overline: {
    marginBottom: 4,
    color: "rgba(214,167,92,0.8)",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2.8,
    textTransform: "uppercase",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "500",
    lineHeight: 32,
  },
  description: {
    maxWidth: 300,
    marginTop: 4,
    color: "rgba(255,255,255,0.5)",
    fontSize: 12.5,
    lineHeight: 19,
  },
  action: {
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
