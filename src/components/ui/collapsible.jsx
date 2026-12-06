
import React, {
  createContext,
  useContext,
  useState,
} from "react";

import {
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  UIManager,
  View,
} from "react-native";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const CollapsibleContext = createContext(null);

function Collapsible({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  style,
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const setOpen = (nextValue) => {
    if (disabled) return;

    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut
    );

    if (!isControlled) {
      setInternalOpen(nextValue);
    }

    onOpenChange?.(nextValue);
  };

  return (
    <CollapsibleContext.Provider
      value={{
        open: isOpen,
        disabled,
        setOpen,
      }}
    >
      <View style={style}>
        {children}
      </View>
    </CollapsibleContext.Provider>
  );
}

function CollapsibleTrigger({
  children,
  asChild = false,
  onPress,
  disabled = false,
  style,
  ...props
}) {
  const context = useContext(CollapsibleContext);

  if (!context) {
    throw new Error(
      "CollapsibleTrigger must be used inside Collapsible."
    );
  }

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityState={{
        expanded: context.open,
        disabled: disabled || context.disabled,
      }}
      disabled={disabled || context.disabled}
      onPress={() => {
        onPress?.();
        context.setOpen(!context.open);
      }}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function CollapsibleContent({
  children,
  forceMount = false,
  style,
}) {
  const context = useContext(CollapsibleContext);

  if (!context) {
    throw new Error(
      "CollapsibleContent must be used inside Collapsible."
    );
  }

  if (!context.open && !forceMount) {
    return null;
  }

  return (
    <View
      accessibilityElementsHidden={!context.open}
      importantForAccessibility={
        context.open ? "auto" : "no-hide-descendants"
      }
      style={[
        styles.content,
        !context.open && styles.hidden,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
  },
  hidden: {
    display: "none",
  },
});

export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
};
