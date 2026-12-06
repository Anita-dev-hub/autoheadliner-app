
import React, { createContext, useContext, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import { ChevronDown } from "lucide-react-native";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const AccordionContext = createContext(null);
const AccordionItemContext = createContext(null);

function Accordion({
  children,
  type = "single",
  collapsible = false,
  defaultValue,
  value,
  onValueChange,
}) {
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? (type === "multiple" ? [] : "")
  );

  const currentValue =
    value !== undefined ? value : internalValue;

  const setCurrentValue = (nextValue) => {
    if (value === undefined) {
      setInternalValue(nextValue);
    }

    onValueChange?.(nextValue);
  };

  const toggleItem = (itemValue) => {
    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut
    );

    if (type === "multiple") {
      const current = Array.isArray(currentValue)
        ? currentValue
        : [];

      const next = current.includes(itemValue)
        ? current.filter((item) => item !== itemValue)
        : [...current, itemValue];

      setCurrentValue(next);
      return;
    }

    if (currentValue === itemValue) {
      if (collapsible) {
        setCurrentValue("");
      }
      return;
    }

    setCurrentValue(itemValue);
  };

  return (
    <AccordionContext.Provider
      value={{
        type,
        currentValue,
        toggleItem,
      }}
    >
      <View>{children}</View>
    </AccordionContext.Provider>
  );
}

function AccordionItem({
  children,
  value,
  style,
}) {
  if (value === undefined || value === null) {
    console.warn(
      "AccordionItem requires a unique value prop."
    );
  }

  return (
    <AccordionItemContext.Provider value={value}>
      <View style={[styles.item, style]}>
        {children}
      </View>
    </AccordionItemContext.Provider>
  );
}

function AccordionTrigger({
  children,
  style,
  textStyle,
  disabled = false,
}) {
  const accordion = useContext(AccordionContext);
  const itemValue = useContext(AccordionItemContext);

  if (!accordion) {
    throw new Error(
      "AccordionTrigger must be inside Accordion."
    );
  }

  const isOpen =
    accordion.type === "multiple"
      ? Array.isArray(accordion.currentValue) &&
        accordion.currentValue.includes(itemValue)
      : accordion.currentValue === itemValue;

  return (
    <Pressable
      onPress={() => accordion.toggleItem(itemValue)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{
        expanded: isOpen,
        disabled,
      }}
      style={({ pressed }) => [
        styles.trigger,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.triggerContent}>
        {typeof children === "string" ||
        typeof children === "number" ? (
          <Text style={[styles.triggerText, textStyle]}>
            {children}
          </Text>
        ) : (
          children
        )}
      </View>

      <ChevronDown
        size={16}
        color="#9CA3AF"
        style={{
          transform: [
            { rotate: isOpen ? "180deg" : "0deg" },
          ],
        }}
      />
    </Pressable>
  );
}

function AccordionContent({
  children,
  style,
}) {
  const accordion = useContext(AccordionContext);
  const itemValue = useContext(AccordionItemContext);

  if (!accordion) {
    throw new Error(
      "AccordionContent must be inside Accordion."
    );
  }

  const isOpen =
    accordion.type === "multiple"
      ? Array.isArray(accordion.currentValue) &&
        accordion.currentValue.includes(itemValue)
      : accordion.currentValue === itemValue;

  if (!isOpen) {
    return null;
  }

  return (
    <View style={[styles.content, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.12)",
  },
  trigger: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    gap: 12,
  },
  triggerContent: {
    flex: 1,
  },
  triggerText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.4,
  },
  content: {
    paddingTop: 0,
    paddingBottom: 16,
  },
});

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
};
