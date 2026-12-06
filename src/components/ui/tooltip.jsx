
import React, {
  createContext,
  useContext,
  useState,
} from "react";

import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const TooltipContext = createContext(null);

function TooltipProvider({ children }) {
  return <>{children}</>;
}

function Tooltip({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  const isOpen = open !== undefined ? open : internalOpen;

  const setIsOpen = (nextValue) => {
    if (open === undefined) {
      setInternalOpen(nextValue);
    }

    onOpenChange?.(nextValue);
  };

  return (
    <TooltipContext.Provider
      value={{
        open: isOpen,
        setOpen: setIsOpen,
      }}
    >
      {children}
    </TooltipContext.Provider>
  );
}

function TooltipTrigger({
  children,
  onPress,
  disabled = false,
  style,
}) {
  const context = useContext(TooltipContext);

  if (!context) {
    throw new Error("TooltipTrigger must be used inside Tooltip.");
  }

  return (
    <Pressable
      onPress={(event) => {
        onPress?.(event);
        if (!disabled) {
          context.setOpen(!context.open);
        }
      }}
      disabled={disabled}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function TooltipContent({
  children,
  style,
  textStyle,
  sideOffset = 4,
}) {
  const context = useContext(TooltipContext);

  if (!context) {
    throw new Error("TooltipContent must be used inside Tooltip.");
  }

  return (
    <Modal
      visible={context.open}
      transparent
      animationType="fade"
      onRequestClose={() => context.setOpen(false)}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => context.setOpen(false)}
      >
        <View
          style={[
            styles.content,
            { marginTop: sideOffset },
            style,
          ]}
        >
          {typeof children === "string" || typeof children === "number" ? (
            <Text style={[styles.text, textStyle]}>
              {children}
            </Text>
          ) : (
            children
          )}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  content: {
    maxWidth: 280,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 7,
    backgroundColor: "#D6A75C",
    elevation: 5,
  },
  text: {
    color: "#171A1F",
    fontSize: 12,
    fontWeight: "500",
  },
});

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
};
