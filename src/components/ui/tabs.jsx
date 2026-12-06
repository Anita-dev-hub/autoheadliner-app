
import React, {
  createContext,
  useContext,
  useState,
} from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const TabsContext = createContext(null);

function Tabs({
  children,
  value,
  defaultValue,
  onValueChange,
  style,
}) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");

  const selectedValue = value !== undefined ? value : internalValue;

  const selectTab = (nextValue) => {
    if (value === undefined) {
      setInternalValue(nextValue);
    }

    onValueChange?.(nextValue);
  };

  return (
    <TabsContext.Provider
      value={{
        value: selectedValue,
        onValueChange: selectTab,
      }}
    >
      <View style={[styles.root, style]}>
        {children}
      </View>
    </TabsContext.Provider>
  );
}

function TabsList({
  children,
  style,
  scrollable = false,
}) {
  const content = (
    <View style={[styles.list, style]}>
      {children}
    </View>
  );

  if (scrollable) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {content}
      </ScrollView>
    );
  }

  return content;
}

function TabsTrigger({
  children,
  value,
  disabled = false,
  style,
  textStyle,
}) {
  const context = useContext(TabsContext);

  if (!context) {
    throw new Error("TabsTrigger must be used inside Tabs.");
  }

  const isActive = context.value === value;

  return (
    <Pressable
      onPress={() => context.onValueChange(value)}
      disabled={disabled}
      accessibilityRole="tab"
      accessibilityState={{
        selected: isActive,
        disabled,
      }}
      style={({ pressed }) => [
        styles.trigger,
        isActive && styles.activeTrigger,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {typeof children === "string" || typeof children === "number" ? (
        <Text
          style={[
            styles.triggerText,
            isActive && styles.activeTriggerText,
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

function TabsContent({
  children,
  value,
  style,
  forceMount = false,
}) {
  const context = useContext(TabsContext);

  if (!context) {
    throw new Error("TabsContent must be used inside Tabs.");
  }

  const isActive = context.value === value;

  if (!isActive && !forceMount) {
    return null;
  }

  return (
    <View
      style={[
        styles.content,
        !isActive && styles.hiddenContent,
        style,
      ]}
      accessibilityRole="tabpanel"
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: "100%",
  },
  list: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    padding: 4,
    borderRadius: 9,
    backgroundColor: "#20242A",
    gap: 4,
  },
  trigger: {
    minHeight: 32,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 7,
  },
  activeTrigger: {
    backgroundColor: "#34383F",
  },
  triggerText: {
    color: "#A1A1AA",
    fontSize: 13,
    fontWeight: "500",
  },
  activeTriggerText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  content: {
    marginTop: 8,
  },
  hiddenContent: {
    display: "none",
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.45,
  },
});

export { Tabs, TabsList, TabsTrigger, TabsContent };
