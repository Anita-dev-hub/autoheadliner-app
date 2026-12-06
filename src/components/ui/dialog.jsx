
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

import { X } from "lucide-react-native";

const DialogContext = createContext(null);

function Dialog({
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
    <DialogContext.Provider value={{ open: isOpen, setOpen }}>
      <View>{children}</View>
    </DialogContext.Provider>
  );
}

function DialogTrigger({
  children,
  onPress,
  disabled = false,
  style,
}) {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error("DialogTrigger must be used inside Dialog.");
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

function DialogPortal({ children }) {
  return <>{children}</>;
}

function DialogOverlay({ style }) {
  const context = useContext(DialogContext);

  if (!context) return null;

  return (
    <Pressable
      style={[styles.overlay, style]}
      onPress={() => context.setOpen(false)}
    />
  );
}

function DialogClose({
  children,
  onPress,
  style,
  accessibilityLabel = "Затвори",
}) {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error("DialogClose must be used inside Dialog.");
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={(event) => {
        onPress?.(event);
        context.setOpen(false);
      }}
      style={style}
    >
      {children || <X size={18} color="#A1A1AA" />}
    </Pressable>
  );
}

function DialogContent({
  children,
  style,
  showCloseButton = true,
  onRequestClose,
  ...props
}) {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error("DialogContent must be used inside Dialog.");
  }

  const close = () => {
    onRequestClose?.();
    context.setOpen(false);
  };

  return (
    <Modal
      visible={context.open}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={close}
      {...props}
    >
      <View style={styles.modalRoot}>
        <Pressable
          style={styles.overlay}
          onPress={close}
        />

        <View
          style={[styles.content, style]}
        >
          {showCloseButton ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Затвори"
              onPress={close}
              style={styles.closeButton}
            >
              <X size={18} color="#A1A1AA" />
            </Pressable>
          ) : null}

          {children}
        </View>
      </View>
    </Modal>
  );
}

function DialogHeader({ children, style }) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  );
}

function DialogFooter({ children, style }) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  );
}

function DialogTitle({ children, style }) {
  return (
    <Text style={[styles.title, style]}>
      {children}
    </Text>
  );
}

function DialogDescription({ children, style }) {
  return (
    <Text style={[styles.description, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  content: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "85%",
    padding: 24,
    paddingTop: 30,
    borderRadius: 12,
    backgroundColor: "#202329",
    borderWidth: 1,
    borderColor: "#454951",
    elevation: 10,
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 2,
    padding: 6,
  },
  header: {
    gap: 6,
    marginBottom: 16,
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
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
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
