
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
  Text,
  View,
} from "react-native";
import { X } from "lucide-react-native";

const SheetContext = createContext(null);

function Sheet({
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
    <SheetContext.Provider value={{ open: isOpen, setOpen }}>
      {children}
    </SheetContext.Provider>
  );
}

function SheetTrigger({ children, onPress, disabled = false, style }) {
  const context = useContext(SheetContext);

  if (!context) {
    throw new Error("SheetTrigger must be used inside Sheet.");
  }

  return (
    <Pressable
      onPress={() => {
        onPress?.();
        context.setOpen(true);
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function SheetClose({ children, onPress, style, disabled = false }) {
  const context = useContext(SheetContext);

  if (!context) {
    throw new Error("SheetClose must be used inside Sheet.");
  }

  return (
    <Pressable
      onPress={() => {
        onPress?.();
        context.setOpen(false);
      }}
      disabled={disabled}
      accessibilityRole="button"
      style={style}
    >
      {children}
    </Pressable>
  );
}

function SheetPortal({ children }) {
  return <>{children}</>;
}

function SheetOverlay({ style }) {
  return <View style={[styles.overlay, style]} />;
}

function SheetContent({
  children,
  side = "right",
  style,
  showCloseButton = true,
  onClose,
}) {
  const context = useContext(SheetContext);

  if (!context) {
    throw new Error("SheetContent must be used inside Sheet.");
  }

  const close = () => {
    context.setOpen(false);
    onClose?.();
  };

  const sideStyle = {
    right: styles.right,
    left: styles.left,
    top: styles.top,
    bottom: styles.bottom,
  }[side] ?? styles.right;

  return (
    <Modal
      visible={context.open}
      transparent
      animationType="slide"
      onRequestClose={close}
      statusBarTranslucent
    >
      <View style={styles.modalRoot}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityLabel="Затвори панела"
        >
          <SheetOverlay />
        </Pressable>

        <View style={[styles.content, sideStyle, style]}>
          {showCloseButton && (
            <Pressable
              onPress={close}
              accessibilityRole="button"
              accessibilityLabel="Затвори"
              hitSlop={10}
              style={styles.closeButton}
            >
              <X size={20} color="#FFFFFF" />
            </Pressable>
          )}

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function SheetHeader({ children, style }) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  );
}

function SheetFooter({ children, style }) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  );
}

function SheetTitle({ children, style, ...props }) {
  return (
    <Text
      accessibilityRole="header"
      style={[styles.title, style]}
      {...props}
    >
      {children}
    </Text>
  );
}

function SheetDescription({ children, style, ...props }) {
  return (
    <Text style={[styles.description, style]} {...props}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  content: {
    position: "absolute",
    backgroundColor: "#171A1F",
    borderColor: "#34383F",
    padding: 24,
    gap: 16,
    elevation: 12,
  },
  right: {
    right: 0,
    top: 0,
    bottom: 0,
    width: "85%",
    maxWidth: 400,
    borderLeftWidth: 1,
  },
  left: {
    left: 0,
    top: 0,
    bottom: 0,
    width: "85%",
    maxWidth: 400,
    borderRightWidth: 1,
  },
  top: {
    top: 0,
    left: 0,
    right: 0,
    maxHeight: "85%",
    borderBottomWidth: 1,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  bottom: {
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: "85%",
    borderTopWidth: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 2,
    padding: 5,
  },
  scroll: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 12,
  },
  header: {
    flexDirection: "column",
    gap: 8,
  },
  footer: {
    flexDirection: "column",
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
  },
});

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
