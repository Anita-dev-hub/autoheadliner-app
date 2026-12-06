
import React, {
  createContext,
  useContext,
  useState,
} from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

const PopoverContext = createContext(null);

function Popover({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const setOpen = (nextValue) => {
    if (!isControlled) {
      setInternalOpen(nextValue);
    }
    onOpenChange?.(nextValue);
  };

  return (
    <PopoverContext.Provider
      value={{
        open: isOpen,
        setOpen,
      }}
    >
      {children}
    </PopoverContext.Provider>
  );
}

function PopoverTrigger({
  children,
  asChild = false,
  onPress,
  disabled = false,
  style,
}) {
  const context = useContext(PopoverContext);

  if (!context) {
    throw new Error("PopoverTrigger must be used inside Popover.");
  }

  return (
    <Pressable
      onPress={() => {
        onPress?.();
        context.setOpen(!context.open);
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ expanded: context.open, disabled }}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function PopoverAnchor({ children, style }) {
  return (
    <View style={style}>
      {children}
    </View>
  );
}

function PopoverContent({
  children,
  style,
  align = "center",
  sideOffset = 4,
  onClose,
}) {
  const context = useContext(PopoverContext);

  if (!context) {
    throw new Error("PopoverContent must be used inside Popover.");
  }

  const close = () => {
    context.setOpen(false);
    onClose?.();
  };

  return (
    <Modal
      visible={context.open}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <Pressable
        style={styles.backdrop}
        onPress={close}
      >
        <View
          style={[
            styles.positioner,
            align === "start" && styles.alignStart,
            align === "end" && styles.alignEnd,
            { paddingTop: sideOffset },
          ]}
        >
          <Pressable
            style={[styles.content, style]}
            onPress={(event) => event.stopPropagation()}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          </Pressable>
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
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  positioner: {
    width: "100%",
    alignItems: "center",
  },
  alignStart: {
    alignItems: "flex-start",
  },
  alignEnd: {
    alignItems: "flex-end",
  },
  content: {
    width: "100%",
    maxWidth: 340,
    maxHeight: "75%",
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#34383F",
    backgroundColor: "#171A1F",
    elevation: 8,
  },
});

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverAnchor,
};
