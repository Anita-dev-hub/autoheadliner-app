
import React, { createContext, useContext, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ChevronDown } from "lucide-react-native";

const NavigationMenuContext = createContext(null);

function NavigationMenu({ children, style }) {
  const [openValue, setOpenValue] = useState(null);

  return (
    <NavigationMenuContext.Provider value={{ openValue, setOpenValue }}>
      <View style={[styles.root, style]}>{children}</View>
    </NavigationMenuContext.Provider>
  );
}

function NavigationMenuList({ children, style }) {
  return (
    <View style={[styles.list, style]}>
      {children}
    </View>
  );
}

function NavigationMenuItem({ children, value, style }) {
  const [localOpen, setLocalOpen] = useState(false);
  const context = useContext(NavigationMenuContext);

  const isOpen = context
    ? context.openValue === value && value != null
    : localOpen;

  const toggle = () => {
    if (context && value != null) {
      context.setOpenValue(isOpen ? null : value);
    } else {
      setLocalOpen((current) => !current);
    }
  };

  return (
    <NavigationMenuItemContext.Provider
      value={{ isOpen, toggle, close: () => {
        if (context && value != null) context.setOpenValue(null);
        else setLocalOpen(false);
      } }}
    >
      <View style={[styles.item, style]}>{children}</View>
    </NavigationMenuItemContext.Provider>
  );
}

const NavigationMenuItemContext = createContext(null);

function navigationMenuTriggerStyle() {
  return styles.trigger;
}

function NavigationMenuTrigger({
  children,
  style,
  textStyle,
  disabled = false,
}) {
  const item = useContext(NavigationMenuItemContext);

  return (
    <Pressable
      onPress={item?.toggle}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ expanded: Boolean(item?.isOpen), disabled }}
      style={({ pressed }) => [
        styles.trigger,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.triggerText, textStyle]}>{children}</Text>
      <ChevronDown
        size={14}
        color="#D6A75C"
        style={item?.isOpen ? styles.rotated : undefined}
      />
    </Pressable>
  );
}

function NavigationMenuContent({
  children,
  style,
  contentStyle,
}) {
  const item = useContext(NavigationMenuItemContext);

  return (
    <Modal
      visible={Boolean(item?.isOpen)}
      transparent
      animationType="fade"
      onRequestClose={item?.close}
    >
      <Pressable style={styles.backdrop} onPress={item?.close}>
        <Pressable
          style={[styles.content, contentStyle, style]}
          onPress={(event) => event.stopPropagation()}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function NavigationMenuLink({
  children,
  onPress,
  style,
  textStyle,
  disabled = false,
}) {
  const item = useContext(NavigationMenuItemContext);

  return (
    <Pressable
      onPress={() => {
        onPress?.();
        item?.close();
      }}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.link,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {typeof children === "string" ? (
        <Text style={[styles.linkText, textStyle]}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

function NavigationMenuIndicator({ visible = false, style }) {
  if (!visible) return null;

  return <View style={[styles.indicator, style]} />;
}

function NavigationMenuViewport({ children, style }) {
  return (
    <View style={[styles.viewport, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "relative",
    zIndex: 10,
  },
  list: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  item: {
    position: "relative",
  },
  trigger: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: "#1A1D22",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  triggerText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.45,
  },
  rotated: {
    transform: [{ rotate: "180deg" }],
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  content: {
    maxHeight: "75%",
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#34383F",
    backgroundColor: "#171A1F",
  },
  link: {
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 7,
  },
  linkText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  indicator: {
    width: 7,
    height: 7,
    backgroundColor: "#D6A75C",
    transform: [{ rotate: "45deg" }],
  },
  viewport: {
    position: "relative",
  },
});

export {
  navigationMenuTriggerStyle,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
};
