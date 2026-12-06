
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

const DrawerContext = createContext(null);

function Drawer({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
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
    <DrawerContext.Provider value={{ open: isOpen, setOpen }}>
      <View {...props}>{children}</View>
    </DrawerContext.Provider>
  );
}

function DrawerTrigger({ children, onPress, disabled, style }) {
  const context = useContext(DrawerContext);

  if (!context) {
    throw new Error("DrawerTrigger must be used inside Drawer.");
  }

  return (
    <Pressable
      disabled={disabled}
      onPress={(event) => {
        onPress?.(event);
        context.setOpen(true);
      }}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function DrawerPortal({ children }) {
  return <>{children}</>;
}

function DrawerOverlay({ style }) {
  const context = useContext(DrawerContext);

  if (!context) return null;

  return (
    <Pressable
      onPress={() => context.setOpen(false)}
      style={[styles.overlay, style]}
    />
  );
}

function DrawerClose({ children, onPress, style }) {
  const context = useContext(DrawerContext);

  if (!context) {
    throw new Error("DrawerClose must be used inside Drawer.");
  }

  return (
    <Pressable
      onPress={(event) => {
        onPress?.(event);
        context.setOpen(false);
      }}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function DrawerContent({
  children,
  style,
  showHandle = true,
  ...props
}) {
  const context = useContext(DrawerContext);

  if (!context) {
    throw new Error("DrawerContent must be used inside Drawer.");
  }

  return (
    <Modal
      visible={context.open}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={() => context.setOpen(false)}
      {...props}
    >
      <View style={styles.modalRoot}>
        <Pressable
          style={styles.overlay}
          onPress={() => context.setOpen(false)}
        />

        <View style={[styles.content, style]}>
          {showHandle ? <View style={styles.handle} /> : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

function DrawerHeader({ children, style }) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  );
}

function DrawerFooter({ children, style }) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  );
}

function DrawerTitle({ children, style }) {
  return (
    <Text style={[styles.title, style]}>
      {children}
    </Text>
  );
}

function DrawerDescription({ children, style }) {
  return (
    <Text style={[styles.description, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "transparent",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  content: {
    width: "100%",
    maxHeight: "90%",
    paddingBottom: 28,
    backgroundColor: "#202329",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: "#454951",
  },
  handle: {
    alignSelf: "center",
    width: 64,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#777C85",
    marginTop: 12,
    marginBottom: 8,
  },
  header: {
    padding: 16,
    gap: 6,
  },
  footer: {
    marginTop: "auto",
    padding: 16,
    gap: 10,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  description: {
    color: "#A1A1AA",
    fontSize: 14,
    lineHeight: 21,
  },
});

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
