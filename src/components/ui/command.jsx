
import React, {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Search, Check } from "lucide-react-native";

const CommandContext = createContext(null);

function Command({
  children,
  value,
  defaultValue = "",
  onValueChange,
  style,
}) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [search, setSearch] = useState("");

  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : internalValue;

  const context = useMemo(
    () => ({
      value: selectedValue,
      search,
      setSearch,
      selectItem: (nextValue) => {
        if (!isControlled) {
          setInternalValue(nextValue);
        }
        onValueChange?.(nextValue);
      },
    }),
    [selectedValue, search, isControlled, onValueChange]
  );

  return (
    <CommandContext.Provider value={context}>
      <View style={[styles.container, style]}>
        {children}
      </View>
    </CommandContext.Provider>
  );
}

function CommandDialog({
  children,
  open = false,
  onOpenChange,
  ...props
}) {
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={() => onOpenChange?.(false)}
      {...props}
    >
      <View style={styles.modalBackdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => onOpenChange?.(false)}
        />
        <View style={styles.modalContent}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

function CommandInput({
  placeholder = "Търси...",
  value,
  onValueChange,
  style,
  ...props
}) {
  const context = useContext(CommandContext);

  if (!context) {
    throw new Error("CommandInput must be used inside Command.");
  }

  const inputValue = value !== undefined ? value : context.search;

  const handleChange = (nextValue) => {
    if (value === undefined) {
      context.setSearch(nextValue);
    }
    onValueChange?.(nextValue);
  };

  return (
    <View style={styles.inputWrapper}>
      <Search size={18} color="#9297A1" />
      <TextInput
        {...props}
        value={inputValue}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor="#9297A1"
        style={[styles.input, style]}
        autoCorrect={false}
      />
    </View>
  );
}

function CommandList({ children, style }) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={[styles.list, style]}
    >
      {children}
    </ScrollView>
  );
}

function CommandEmpty({ children, style }) {
  const context = useContext(CommandContext);

  if (!context) {
    throw new Error("CommandEmpty must be used inside Command.");
  }

  return (
    <View style={style}>
      {children ? (
        <Text style={styles.emptyText}>{children}</Text>
      ) : (
        <Text style={styles.emptyText}>Няма намерени резултати.</Text>
      )}
    </View>
  );
}

function CommandGroup({ children, heading, style }) {
  return (
    <View style={[styles.group, style]}>
      {heading ? (
        <Text style={styles.groupHeading}>{heading}</Text>
      ) : null}
      {children}
    </View>
  );
}

function CommandSeparator({ style }) {
  return <View style={[styles.separator, style]} />;
}

function CommandItem({
  children,
  value,
  onSelect,
  disabled = false,
  style,
}) {
  const context = useContext(CommandContext);

  if (!context) {
    throw new Error("CommandItem must be used inside Command.");
  }

  const itemValue = String(value ?? children ?? "");
  const matchesSearch =
    !context.search ||
    itemValue.toLowerCase().includes(context.search.toLowerCase()) ||
    (typeof children === "string" &&
      children.toLowerCase().includes(context.search.toLowerCase()));

  if (!matchesSearch) {
    return null;
  }

  const selected = context.value === itemValue;

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        context.selectItem(itemValue);
        onSelect?.(itemValue);
      }}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      style={({ pressed }) => [
        styles.item,
        selected && styles.selectedItem,
        pressed && !disabled && styles.pressedItem,
        disabled && styles.disabledItem,
        style,
      ]}
    >
      <View style={styles.itemContent}>
        {typeof children === "string" ||
        typeof children === "number" ? (
          <Text style={styles.itemText}>{children}</Text>
        ) : (
          children
        )}
      </View>

      {selected ? <Check size={17} color="#D6A75C" /> : null}
    </Pressable>
  );
}

function CommandShortcut({ children, style }) {
  return (
    <Text style={[styles.shortcut, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "#202329",
    borderRadius: 10,
    overflow: "hidden",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    maxHeight: "80%",
    backgroundColor: "#202329",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#454951",
  },
  inputWrapper: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#454951",
  },
  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    paddingVertical: 10,
  },
  list: {
    maxHeight: 300,
  },
  emptyText: {
    padding: 20,
    color: "#9297A1",
    textAlign: "center",
    fontSize: 14,
  },
  group: {
    padding: 6,
  },
  groupHeading: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: "#9297A1",
    fontSize: 12,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    backgroundColor: "#454951",
    marginVertical: 4,
  },
  item: {
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 6,
  },
  selectedItem: {
    backgroundColor: "#343840",
  },
  pressedItem: {
    backgroundColor: "#3A3F48",
  },
  disabledItem: {
    opacity: 0.4,
  },
  itemContent: {
    flex: 1,
  },
  itemText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  shortcut: {
    marginLeft: 12,
    color: "#9297A1",
    fontSize: 11,
    letterSpacing: 1,
  },
});

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
};
