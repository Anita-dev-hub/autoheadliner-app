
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

const ContextMenuContext = createContext(null);

function ContextMenu({ children }) {
  const [visible, setVisible] = useState(false);

  return (
    <ContextMenuContext.Provider
      value={{ visible, setVisible }}
    >
      <View>{children}</View>
    </ContextMenuContext.Provider>
  );
}

function ContextMenuTrigger({ children, onLongPress, style }) {
  const context = useContext(ContextMenuContext);

  if (!context) {
    throw new Error("ContextMenuTrigger must be inside ContextMenu.");
  }

  return (
    <Pressable
      onLongPress={(event) => {
        onLongPress?.(event);
        context.setVisible(true);
      }}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function ContextMenuContent({ children, style }) {
  const context = useContext(ContextMenuContext);

  if (!context) {
    throw new Error("ContextMenuContent must be inside ContextMenu.");
  }

  return (
    <Modal
      visible={context.visible}
      transparent
      animationType="fade"
      onRequestClose={() => context.setVisible(false)}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => context.setVisible(false)}
      >
        <Pressable
          style={[styles.menu, style]}
          onPress={(event) => event.stopPropagation()}
        >
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function ContextMenuItem({
  children,
  onSelect,
  disabled = false,
  inset = false,
  style,
}) {
  const context = useContext(ContextMenuContext);

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        onSelect?.();
        context?.setVisible(false);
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

function ContextMenuCheckboxItem({
  children,
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
}) {
  const context = useContext(ContextMenuContext);

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        onCheckedChange?.(!checked);
      }}
      style={({ pressed }) => [
        styles.item,
        styles.indentedItem,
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

const RadioGroupContext = createContext(null);

function ContextMenuRadioGroup({
  children,
  value,
  onValueChange,
}) {
  return (
    <RadioGroupContext.Provider
      value={{ value, onValueChange }}
    >
      <View>{children}</View>
    </RadioGroupContext.Provider>
  );
}

function ContextMenuRadioItem({
  children,
  value,
  disabled = false,
  style,
}) {
  const radio = useContext(RadioGroupContext);

  const selected = radio?.value === value;

  return (
    <Pressable
      disabled={disabled}
      onPress={() => radio?.onValueChange?.(value)}
      style={({ pressed }) => [
        styles.item,
        styles.indentedItem,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.indicator}>
        {selected ? (
          <Circle
            size={11}
            fill="#D6A75C"
            color="#D6A75C"
          />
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

function ContextMenuLabel({ children, inset = false, style }) {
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

function ContextMenuSeparator({ style }) {
  return <View style={[styles.separator, style]} />;
}

function ContextMenuShortcut({ children, style }) {
  return (
    <Text style={[styles.shortcut, style]}>
      {children}
    </Text>
  );
}

function ContextMenuGroup({ children, style }) {
  return <View style={style}>{children}</View>;
}

function ContextMenuPortal({ children }) {
  return <>{children}</>;
}

function ContextMenuSub({ children }) {
  return <View>{children}</View>;
}

function ContextMenuSubTrigger({ children, inset = false, style }) {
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

function ContextMenuSubContent({ children, style }) {
  return (
    <View style={[styles.subContent, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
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
  indentedItem: {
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
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};

