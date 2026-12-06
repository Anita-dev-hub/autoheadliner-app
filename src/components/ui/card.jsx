
import React from "react";
import { StyleSheet, Text, View } from "react-native";

function Card({ children, style, ...props }) {
  return (
    <View {...props} style={[styles.card, style]}>
      {children}
    </View>
  );
}

function CardHeader({ children, style, ...props }) {
  return (
    <View {...props} style={[styles.header, style]}>
      {children}
    </View>
  );
}

function CardTitle({ children, style, ...props }) {
  return (
    <Text {...props} style={[styles.title, style]}>
      {children}
    </Text>
  );
}

function CardDescription({ children, style, ...props }) {
  return (
    <Text {...props} style={[styles.description, style]}>
      {children}
    </Text>
  );
}

function CardContent({ children, style, ...props }) {
  return (
    <View {...props} style={[styles.content, style]}>
      {children}
    </View>
  );
}

function CardFooter({ children, style, ...props }) {
  return (
    <View {...props} style={[styles.footer, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: "#202329",
    borderWidth: 1,
    borderColor: "#30343B",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 2,
  },
  header: {
    flexDirection: "column",
    padding: 24,
    paddingBottom: 8,
    gap: 6,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  description: {
    color: "#A1A1AA",
    fontSize: 14,
    lineHeight: 20,
  },
  content: {
    padding: 24,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 8,
  },
});

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
};
