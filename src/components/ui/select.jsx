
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
  ChevronDown,
  ChevronUp,
} from "lucide-react-native";

const SelectContext = createContext(null);

function Select({
  children,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
}) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);

  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : internalValue;

  const selectValue = (nextValue) => {
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
    setOpen(false);
  };

  return (
    <SelectContext.Provider
      value={{
        value: selectedValue,
        open,
        setOpen,
        selectValue,
        disabled,
      }}
    >
      {children}
    </SelectContext.Provider>
  );
}

function SelectGroup({ children, style }) {
  return <View style={style}>{children}</View>;
}

function SelectValue({ placeholder, children, style }) {
  const context = useContext(SelectContext);

  if (!context) {
    throw new Error("SelectValue must be used inside Select.");
  }

  const selectedLabel = context.labels?.[context.value];

  return (
    <Text style={[styles.valueText, style]} numberOfLines={1}>
      {children ?? selectedLabel ?? placeholder ?? "Избери"}
    </Text>
  );
}

function SelectTrigger({
  children,
  style,
  disabled = false,
  placeholder,
}) {
  const context = useContext(SelectContext);

  if (!context) {
    throw new Error("SelectTrigger must be used inside Select.");
  }

  const isDisabled = disabled || context.disabled;

  return (
    <Pressable
      onPress={() => context.setOpen(true)}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{
        expanded: context.open,
        disabled: isDisabled,
      }}
      style={({ pressed }) => [
        styles.trigger,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {typeof children === "string" ? (
        <Text style={styles.valueText} numberOfLines={1}>
          {children}
        </Text>
      ) : (
        <View style={styles.triggerContent}>
          {children ?? (
            <Text style={styles.placeholder}>
              {placeholder ?? "Избери"}
            </Text>
          )}
        </View>
      )}
      <ChevronDown size={17} color="#9CA3AF" />
    </Pressable>
  );
}

function SelectContent({
  children,
  style,
  position,
}) {
  const context = useContext(SelectContext);

  if (!context) {
    throw new Error("SelectContent must be used inside Select.");
  }

  return (
    <Modal
      visible={context.open}
      transparent
      animationType="fade"
      onRequestClose={() => context.setOpen(false)}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => context.setOpen(false)}
      >
        <Pressable
          style={[styles.content, style]}
          onPress={(event) => event.stopPropagation()}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
          >
            {children}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function SelectScrollUpButton({ onPress, style }) {
  return (
    <Pressable onPress={onPress} style={[styles.scrollButton, style]}>
      <ChevronUp size={16} color="#D6A75C" />
    </Pressable>
  );
}

function SelectScrollDownButton({ onPress, style }) {
  return (
    <Pressable onPress={onPress} style={[styles.scrollButton, style]}>
      <ChevronDown size={16} color="#D6A75C" />
    </Pressable>
  );
}

function SelectLabel({ children, style }) {
  return (
    <Text style={[styles.label, style]}>
      {children}
    </Text>
  );
}

function SelectItem({
  children,
  value,
  disabled = false,
  style,
  textStyle,
}) {
  const context = useContext(SelectContext);

  if (!context) {
    throw new Error("SelectItem must be used inside Select.");
  }

  const isSelected = context.value === value;
  const isDisabled = disabled || context.disabled;

  return (
    <Pressable
      onPress={() => context.selectValue(value)}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{
        selected: isSelected,
        disabled: isDisabled,
      }}
      style={({ pressed }) => [
        styles.item,
        isSelected && styles.selectedItem,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.itemText, textStyle]}>
        {children}
      </Text>
      {isSelected && <Check size={17} color="#D6A75C" />}
    </Pressable>
  );
}

function SelectSeparator({ style }) {
  return <View style={[styles.separator, style]} />;
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 40,
    width: "100%",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#454A52",
    backgroundColor: "#171A1F",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  triggerContent: {
    flex: 1,
  },
  valueText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
  },
  placeholder: {
    color: "#9CA3AF",
    fontSize: 14,
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  content: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "70%",
    alignSelf: "center",
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#34383F",
    backgroundColor: "#171A1F",
  },
  item: {
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  selectedItem: {
    backgroundColor: "#29241D",
  },
  itemText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
  },
  label: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: "#D6A75C",
    fontSize: 13,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    marginVertical: 5,
    backgroundColor: "#34383F",
  },
  scrollButton: {
    alignItems: "center",
    paddingVertical: 5,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.4,
  },
});

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};
