
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { ChevronRight, MoreHorizontal } from "lucide-react-native";

function Breadcrumb({ children, style, ...props }) {
  return (
    <View
      accessibilityRole="navigation"
      accessibilityLabel="breadcrumb"
      style={[styles.container, style]}
      {...props}
    >
      {children}
    </View>
  );
}

function BreadcrumbList({ children, style, ...props }) {
  return (
    <View
      style={[styles.list, style]}
      {...props}
    >
      {children}
    </View>
  );
}

function BreadcrumbItem({ children, style, ...props }) {
  return (
    <View
      style={[styles.item, style]}
      {...props}
    >
      {children}
    </View>
  );
}

function BreadcrumbLink({
  children,
  href,
  onPress,
  style,
  textStyle,
  ...props
}) {
  const content = (
    <Text style={[styles.link, textStyle]}>
      {children}
    </Text>
  );

  if (href) {
    return (
      <Link href={href} asChild>
        <Pressable
          {...props}
          onPress={onPress}
          style={style}
          accessibilityRole="link"
        >
          {content}
        </Pressable>
      </Link>
    );
  }

  return (
    <Pressable
      {...props}
      onPress={onPress}
      style={style}
      accessibilityRole="button"
    >
      {content}
    </Pressable>
  );
}

function BreadcrumbPage({ children, style, ...props }) {
  return (
    <Text
      accessibilityRole="text"
      accessibilityState={{ disabled: true }}
      style={[styles.currentPage, style]}
      {...props}
    >
      {children}
    </Text>
  );
}

function BreadcrumbSeparator({ children, style, ...props }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[styles.separator, style]}
      {...props}
    >
      {children || (
        <ChevronRight size={14} color="#858B95" />
      )}
    </View>
  );
}

function BreadcrumbEllipsis({ style, ...props }) {
  return (
    <View
      accessibilityRole="text"
      accessibilityLabel="Още"
      style={[styles.ellipsis, style]}
      {...props}
    >
      <MoreHorizontal size={18} color="#858B95" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  list: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  link: {
    color: "#A1A1AA",
    fontSize: 14,
  },
  currentPage: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  separator: {
    alignItems: "center",
    justifyContent: "center",
  },
  ellipsis: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
