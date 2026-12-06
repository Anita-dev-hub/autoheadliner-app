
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

const HoverCardContext = createContext(null);

function HoverCard({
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
    <HoverCardContext.Provider value={{ open: isOpen, setOpen }}>
      <View>{children}</View>
    </HoverCardContext.Provider>
  );
}

function HoverCardTrigger({
  children,
  onPress,
  disabled = false,
  style,
}) {
  const context = useContext(HoverCardContext);

  if (!context) {
    throw new Error("HoverCardTrigger must be inside HoverCard.");
  }

  return (
    <Pressable
      disabled={disabled}
      onPress={(event) => {
        onPress?.(event);
        context.setOpen(!context.open);
      }}
      onLongPress={() => context.setOpen(true)}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function HoverCardContent({
  children,
  style,
  onClose,
}) {
  const context = useContext(HoverCardContext);

  if (!context) {
    throw new Error("HoverCardContent must be inside HoverCard.");
  }

  const close = () => {
    onClose?.();
    context.setOpen(false);
  };

  return (
    <Modal
      visible={context.open}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={close}
    >
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          onPress={close}
        />

        <View style={[styles.content, style]}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  content: {
    width: "100%",
    maxWidth: 320,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#454951",
    backgroundColor: "#202329",
    elevation: 8,
  },
});

export {
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
};
