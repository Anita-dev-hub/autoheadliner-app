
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

import {
  Check,
  ChevronRight,
  Circle,
} from "lucide-react-native";

const DropdownMenuContext = createContext(null);
const DropdownRadioContext = createContext(null);

function DropdownMenu({ children, open, defaultOpen = false, onOpenChange }) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const setOpen = (nextValue) => {
    if (!isControlled) setInternalOpen(nextValue);
    onOpenChange?.(nextValue);
  };

  return (
    <DropdownMenuContext.Provider value={{ open: isOpen, setOpen }}>
      <View>{children}</View>
    </DropdownMenuContext.Provider>
  );
}

function DropdownMenuTrigger({ children, onPress, disabled, style }) {
  const context = useContext(DropdownMenuContext);

  if (!context) {
    throw new Error("DropdownMenuTrigger must be inside DropdownMenu.");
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

function DropdownMenuPortal({ children }) {
  return <>{children}</>;
}

function DropdownMenuContent({
  children,
  style,
  onClose,
}) {
  const context = useContext(DropdownMenuContext);

  if (!context) {
    throw new Error("DropdownMenuContent must be inside DropdownMenu.");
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
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={close} />
        <View style={[styles.menu, style]}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

function DropdownMenuItem({
  children,
  onSelect,
  onPress,
  disabled = false,
  inset = false,
  style,
}) {
  const context = useContext(DropdownMenuContext);

  return (
    <Pressable
      disabled={disabled}
      onPress={(event) => {
        onPress?.(event);
        onSelect?.();
        context?.setOpen(false);
      }}
      style={({ pressed }) => [
        styles.item,
        inset && styles.inset,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {typeof children === "string" ||
      typeof children === "number" ? (
        <Text style={styles.itemText}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

function DropdownMenuCheckboxItem({
  children,
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => onCheckedChange?.(!checked)}
      style={({ pressed }) => [
        styles.item,
        styles.indented,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.indicator}>
        {checked ? <Check size={16} color="#D6A75C" /> : null}
      </View>
      <View style={styles.itemContent}>
        {typeof children === "string" ||
        typeof children === "number" ? (
          <Text style={styles.itemText}>{children}</Text>
        ) : (
          children
        )}
      </View>
    </Pressable>
  );
}

function DropdownMenuRadioGroup({ children, value, onValueChange }) {
  return (
    <DropdownRadioContext.Provider value={{ value, onValueChange }}>
      <View>{children}</View>
    </DropdownRadioContext.Provider>
  );
}

function DropdownMenuRadioItem({
  children,
  value,
  disabled = false,
  style,
}) {
  const radio = useContext(DropdownRadioContext);
  const selected = radio?.value === value;

  return (
    <Pressable
      disabled={disabled}
      onPress={() => radio?.onValueChange?.(value)}
      style={({ pressed }) => [
        styles.item,
        styles.indented,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.indicator}>
        {selected ? (
          <Circle size={10} color="#D6A75C" fill="#D6A75C" />
        ) : null}
      </View>
      <View style={styles.itemContent}>
        {typeof children === "string" ||
        typeof children === "number" ? (
          <Text style={styles.itemText}>{children}</Text>
        ) : (
          children
        )}
      </View>
    </Pressable>
  );
}

function DropdownMenuLabel({ children, inset = false, style }) {
  return (
    <View style={[styles.labelContainer, inset && styles.inset, style]}>
      {typeof children === "string" ||
      typeof children === "number" ? (
        <Text style={styles.label}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
}

function DropdownMenuSeparator({ style }) {
  return <View style={[styles.separator, style]} />;
}

function DropdownMenuShortcut({ children, style }) {
  return (
    <Text style={[styles.shortcut, style]}>
      {children}
    </Text>
  );
}

function DropdownMenuGroup({ children, style }) {
  return <View style={style}>{children}</View>;
}

function DropdownMenuSub({ children }) {
  return <View>{children}</View>;
}

function DropdownMenuSubTrigger({ children, inset = false, style }) {
  return (
    <View style={[styles.item, inset && styles.inset, style]}>
      <View style={styles.itemContent}>
        {typeof children === "string" ||
        typeof children === "number" ? (
          <Text style={styles.itemText}>{children}</Text>
        ) : (
          children
        )}
      </View>
      <ChevronRight size={16} color="#9297A1" />
    </View>
  );
}

function DropdownMenuSubContent({ children, style }) {
  return (
    <View style={[styles.subContent, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  menu: {
    width: "100%",
    maxWidth: 320,
    padding: 5,
    borderRadius: 9,
    backgroundColor: "#202329",
    borderWidth: 1,
    borderColor: "#454951",
    elevation: 8,
  },
  item: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 5,
    gap: 9,
  },
  itemContent: {
    flex: 1,
  },
  itemText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  indented: {
    paddingLeft: 8,
  },
  inset: {
    paddingLeft: 28,
  },
  indicator: {
    width: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    backgroundColor: "#343840",
  },
  disabled: {
    opacity: 0.4,
  },
  labelContainer: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    backgroundColor: "#454951",
    marginVertical: 4,
  },
  shortcut: {
    marginLeft: "auto",
    color: "#9297A1",
    fontSize: 11,
    letterSpacing: 1,
  },
  subContent: {
    marginLeft: 16,
    paddingLeft: 8,
    borderLeftWidth: 1,
    borderLeftColor: "#454951",
  },
});

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
};
