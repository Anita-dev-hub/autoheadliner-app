
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from "lucide-react-native";

function Pagination({ children, style, ...props }) {
  return (
    <View
      accessibilityRole="none"
      style={[styles.pagination, style]}
      {...props}
    >
      {children}
    </View>
  );
}

function PaginationContent({ children, style, ...props }) {
  return (
    <View
      style={[styles.content, style]}
      {...props}
    >
      {children}
    </View>
  );
}

function PaginationItem({ children, style, ...props }) {
  return (
    <View style={style} {...props}>
      {children}
    </View>
  );
}

function PaginationLink({
  children,
  isActive = false,
  onPress,
  disabled = false,
  style,
  textStyle,
  size = "icon",
  accessibilityLabel,
}) {
  const isIcon = size === "icon";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        selected: isActive,
        disabled,
      }}
      style={({ pressed }) => [
        styles.link,
        isIcon ? styles.iconLink : styles.defaultLink,
        isActive && styles.activeLink,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {typeof children === "string" || typeof children === "number" ? (
        <Text
          style={[
            styles.linkText,
            isActive && styles.activeText,
            textStyle,
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

function PaginationPrevious({
  children = "Previous",
  onPress,
  disabled = false,
  style,
  ...props
}) {
  return (
    <PaginationLink
      onPress={onPress}
      disabled={disabled}
      size="default"
      accessibilityLabel="Go to previous page"
      style={[styles.directionLink, style]}
      {...props}
    >
      <ChevronLeft size={16} color="#FFFFFF" />
      <Text style={styles.linkText}>{children}</Text>
    </PaginationLink>
  );
}

function PaginationNext({
  children = "Next",
  onPress,
  disabled = false,
  style,
  ...props
}) {
  return (
    <PaginationLink
      onPress={onPress}
      disabled={disabled}
      size="default"
      accessibilityLabel="Go to next page"
      style={[styles.directionLink, style]}
      {...props}
    >
      <Text style={styles.linkText}>{children}</Text>
      <ChevronRight size={16} color="#FFFFFF" />
    </PaginationLink>
  );
}

function PaginationEllipsis({ style }) {
  return (
    <View
      accessible
      accessibilityLabel="More pages"
      style={[styles.ellipsis, style]}
    >
      <MoreHorizontal size={18} color="#9CA3AF" />
    </View>
  );
}

const styles = StyleSheet.create({
  pagination: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  link: {
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: "transparent",
  },
  iconLink: {
    width: 36,
  },
  defaultLink: {
    paddingHorizontal: 10,
  },
  directionLink: {
    paddingHorizontal: 9,
    gap: 5,
  },
  activeLink: {
    borderColor: "#D6A75C",
    backgroundColor: "#29241D",
  },
  linkText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  activeText: {
    color: "#D6A75C",
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.35,
  },
  ellipsis: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
