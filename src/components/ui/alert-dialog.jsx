
import React, { createContext, useContext, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const AlertDialogContext = createContext(null);

function AlertDialog({ children, open, defaultOpen = false, onOpenChange }) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  const isOpen = open !== undefined ? open : internalOpen;

  const setOpen = (nextValue) => {
    if (open === undefined) {
      setInternalOpen(nextValue);
    }

    onOpenChange?.(nextValue);
  };

  return (
    <AlertDialogContext.Provider value={{ isOpen, setOpen }}>
      {children}
    </AlertDialogContext.Provider>
  );
}

function AlertDialogTrigger({ children, onPress, disabled = false, ...props }) {
  const context = useContext(AlertDialogContext);

  if (!context) {
    throw new Error("AlertDialogTrigger must be used inside AlertDialog.");
  }

  return (
    <Pressable
      {...props}
      disabled={disabled}
      onPress={(event) => {
        onPress?.(event);
        context.setOpen(true);
      }}
    >
      {children}
    </Pressable>
  );
}

function AlertDialogPortal({ children }) {
  return children;
}

function AlertDialogOverlay() {
  return <View style={styles.overlay} />;
}

function AlertDialogContent({ children, style, onRequestClose }) {
  const context = useContext(AlertDialogContext);

  if (!context) {
    throw new Error("AlertDialogContent must be used inside AlertDialog.");
  }

  return (
    <Modal
      visible={context.isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        onRequestClose?.();
        context.setOpen(false);
      }}
    >
      <View style={styles.modalRoot}>
        <AlertDialogOverlay />
        <View style={[styles.content, style]}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

function AlertDialogHeader({ children, style }) {
  return <View style={[styles.header, style]}>{children}</View>;
}

function AlertDialogFooter({ children, style }) {
  return <View style={[styles.footer, style]}>{children}</View>;
}

function AlertDialogTitle({ children, style, ...props }) {
  return (
    <Text {...props} style={[styles.title, style]}>
      {children}
    </Text>
  );
}

function AlertDialogDescription({ children, style, ...props }) {
  return (
    <Text {...props} style={[styles.description, style]}>
      {children}
    </Text>
  );
}

function AlertDialogAction({
  children,
  onPress,
  style,
  textStyle,
  disabled = false,
}) {
  const context = useContext(AlertDialogContext);

  return (
    <Pressable
      disabled={disabled}
      style={({ pressed }) => [
        styles.action,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      onPress={(event) => {
        onPress?.(event);
        context?.setOpen(false);
      }}
    >
      {typeof children === "string" || typeof children === "number" ? (
        <Text style={[styles.actionText, textStyle]}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

function AlertDialogCancel({
  children = "Отказ",
  onPress,
  style,
  textStyle,
  disabled = false,
}) {
  const context = useContext(AlertDialogContext);

  return (
    <Pressable
      disabled={disabled}
      style={({ pressed }) => [
        styles.cancel,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      onPress={(event) => {
        onPress?.(event);
        context?.setOpen(false);
      }}
    >
      {typeof children === "string" || typeof children === "number" ? (
        <Text style={[styles.cancelText, textStyle]}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  content: {
    width: "100%",
    maxWidth: 480,
    backgroundColor: "#17191D",
    borderColor: "#30343B",
    borderWidth: 1,
    borderRadius: 12,
    padding: 24,
    gap: 16,
  },
  header: {
    gap: 8,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 8,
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
  action: {
    minHeight: 42,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#D6A75C",
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    color: "#17191D",
    fontWeight: "600",
    fontSize: 14,
  },
  cancel: {
    minHeight: 42,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#454951",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: "#FFFFFF",
    fontWeight: "500",
    fontSize: 14,
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.45,
  },
});

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
