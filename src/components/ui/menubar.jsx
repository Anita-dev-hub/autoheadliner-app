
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

import {
  Check,
  ChevronRight,
  Circle,
} from "lucide-react-native";

const MenubarContext = createContext(null);
const MenubarRadioContext = createContext(null);

function Menubar({ children, style }) {
  return (
    <View style={[styles.menubar, style]}>
      {children}
    </View>
  );
}

function MenubarMenu({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <MenubarContext.Provider value={{ open, setOpen }}>
      <View>{children}</View>
    </MenubarContext.Provider>
  );
}

function MenubarGroup({ children, style }) {
  return <View style={style}>{children}</View>;
}

function MenubarPortal({ children }) {
  return <>{children}</>;
}

function MenubarTrigger({
  children,
  onPress,
  disabled = false,
  style,
}) {
  const context = useContext(MenubarContext);

  if (!context) {
    throw new Error("MenubarTrigger must be inside MenubarMenu.");
  }

  return (
    <Pressable
      disabled={disabled}
      onPress={(event) => {
        onPress?.(event);
        context.setOpen(!context.open);
      }}
      style={({ pressed }) => [
        styles.trigger,
        context.open && styles.triggerActive,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {typeof children === "string" ? (
        <Text style={styles.triggerText}>{children}</Text>
      ) : children}
    </Pressable>
  );
}

function MenubarContent({
  children,
  style,
  onClose,
}) {
  const context = useContext(MenubarContext);

  if (!context) {
    throw new Error("MenubarContent must be inside MenubarMenu.");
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
        <Pressable
          style={styles.backdrop}
          onPress={close}
        />
        <ScrollView
          style={[styles.menu, style]}
          contentContainerStyle={styles.menuContent}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}

function MenubarItem({
  children,
  onSelect,
  onPress,
  disabled = false,
  inset = false,
  style,
}) {
  const context = useContext(MenubarContext);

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
      <View style={styles.itemContent}>
        {typeof children === "string" ||
        typeof children === "number" ? (
          <Text style={styles.itemText}>{children}</Text>
        ) : children}
      </View>
    </Pressable>
  );
}

function MenubarCheckboxItem({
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
        {checked ? (
          <Check size={16} color="#D6A75C" />
        ) : null}
      </View>
      <View style={styles.itemContent}>
        {typeof children === "string" ||
        typeof children === "number" ? (
          <Text style={styles.itemText}>{children}</Text>
        ) : children}
      </View>
    </Pressable>
  );
}

function MenubarRadioGroup({ children, value, onValueChange }) {
  return (
    <MenubarRadioContext.Provider value={{ value, onValueChange }}>
      <View>{children}</View>
    </MenubarRadioContext.Provider>
  );
}

function MenubarRadioItem({
  children,
  value,
  disabled = false,
  style,
}) {
  const radio = useContext(MenubarRadioContext);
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
          <Circle
            size={10}
            color="#D6A75C"
            fill="#D6A75C"
          />
        ) : null}
      </View>
      <View style={styles.itemContent}>
        {typeof children === "string" ||
        typeof children === "number" ? (
          <Text style={styles.itemText}>{children}</Text>
        ) : children}
      </View>
    </Pressable>
  );
}

function MenubarLabel({ children, inset = false, style }) {
  return (
    <View style={[styles.labelContainer, inset && styles.inset, style]}>
      {typeof children === "string" ? (
        <Text style={styles.label}>{children}</Text>
      ) : children}
    </View>
  );
}

function MenubarSeparator({ style }) {
  return <View style={[styles.separator, style]} />;
}

function MenubarShortcut({ children, style }) {
  return (
    <Text style={[styles.shortcut, style]}>
      {children}
    </Text>
  );
}

function MenubarSub({ children }) {
  return <View>{children}</View>;
}

function MenubarSubTrigger({
  children,
  inset = false,
  style,
}) {
  return (
    <View style={[styles.item, inset && styles.inset, style]}>
      <View style={styles.itemContent}>
        {typeof children === "string" ? (
          <Text style={styles.itemText}>{children}</Text>
        ) : children}
      </View>
      <ChevronRight size={16} color="#9297A1" />
    </View>
  );
}

function MenubarSubContent({ children, style }) {
  return (
    <View style={[styles.subContent, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  menubar: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 4,
    borderWidth: 1,
    borderColor: "#454951",
    borderRadius: 8,
    backgroundColor: "#202329",
  },
  trigger: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
  },
  triggerActive: {
    backgroundColor: "#343840",
  },
  triggerText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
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
    maxWidth: 300,
    maxHeight: "70%",
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#454951",
    backgroundColor: "#202329",
    elevation: 8,
  },
  menuContent: {
    padding: 5,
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
  inset: {
    paddingLeft: 28,
  },
  indented: {
    paddingLeft: 8,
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
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
};
