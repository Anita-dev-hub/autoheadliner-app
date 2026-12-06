
import React, {
  forwardRef,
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

import { ChevronDown, Check } from "lucide-react-native";

const CustomInput = forwardRef(function CustomInput(
  {
    label,
    error,
    hint,
    as = "input",
    children,
    style,
    inputStyle,
    placeholder,
    value,
    onChangeText,
    onChange,
    editable = true,
    disabled = false,
    multiline,
    numberOfLines,
    options,
    ...props
  },
  ref
) {
  const [selectOpen, setSelectOpen] = useState(false);

  const isDisabled = disabled || !editable;

  const normalizedOptions =
    options ||
    React.Children.toArray(children)
      .filter((child) => React.isValidElement(child))
      .map((child) => ({
        label: String(child.props.children ?? child.props.label ?? ""),
        value: child.props.value,
        disabled: child.props.disabled,
      }));

  const selectedOption = normalizedOptions.find(
    (option) => String(option.value) === String(value ?? "")
  );

  const handleSelect = (option) => {
    if (option.disabled) return;

    onChangeText?.(String(option.value));

    onChange?.({
      target: {
        value: option.value,
      },
      nativeEvent: {
        text: String(option.value),
      },
    });

    setSelectOpen(false);
  };

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <Text style={styles.label}>{label}</Text>
      ) : null}

      {as === "select" ? (
        <>
          <Pressable
            onPress={() => !isDisabled && setSelectOpen(true)}
            disabled={isDisabled}
            accessibilityRole="button"
            accessibilityLabel={label || placeholder || "Избери"}
            style={[
              styles.field,
              styles.selectField,
              error && styles.errorBorder,
              isDisabled && styles.disabled,
              inputStyle,
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.inputText,
                !selectedOption && styles.placeholder,
              ]}
            >
              {selectedOption?.label || placeholder || "Избери"}
            </Text>

            <ChevronDown size={18} color="rgba(255,255,255,0.4)" />
          </Pressable>

          <Modal
            visible={selectOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setSelectOpen(false)}
          >
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setSelectOpen(false)}
            >
              <Pressable
                style={styles.optionsContainer}
                onPress={() => {}}
              >
                <Text style={styles.optionsTitle}>
                  {label || "Избери"}
                </Text>

                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  style={styles.optionsList}
                >
                  {normalizedOptions.map((option, index) => {
                    const selected =
                      String(option.value) === String(value ?? "");

                    return (
                      <Pressable
                        key={`${option.value}-${index}`}
                        onPress={() => handleSelect(option)}
                        disabled={option.disabled}
                        style={[
                          styles.option,
                          selected && styles.selectedOption,
                          option.disabled && styles.disabled,
                        ]}
                      >
                        <Text style={styles.optionText}>
                          {option.label}
                        </Text>

                        {selected ? (
                          <Check size={17} color="#D6A75C" />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Pressable
                  onPress={() => setSelectOpen(false)}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeButtonText}>Затвори</Text>
                </Pressable>
              </Pressable>
            </Pressable>
          </Modal>
        </>
      ) : (
        <TextInput
          ref={ref}
          value={value == null ? "" : String(value)}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="rgba(255,255,255,0.25)"
          editable={!isDisabled}
          multiline={as === "textarea" || multiline}
          numberOfLines={
            as === "textarea" ? numberOfLines || 4 : numberOfLines
          }
          textAlignVertical={
            as === "textarea" ? "top" : "center"
          }
          style={[
            styles.field,
            as === "textarea" && styles.textarea,
            error && styles.errorBorder,
            isDisabled && styles.disabled,
            inputStyle,
          ]}
          {...props}
        />
      )}

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    gap: 6,
  },
  label: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  field: {
    width: "100%",
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.04)",
    color: "#FFFFFF",
    fontSize: 14,
  },
  inputText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
  },
  placeholder: {
    color: "rgba(255,255,255,0.25)",
  },
  selectField: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  textarea: {
    minHeight: 112,
    paddingTop: 12,
    paddingBottom: 12,
    lineHeight: 21,
  },
  errorBorder: {
    borderColor: "rgba(220,80,80,0.7)",
  },
  disabled: {
    opacity: 0.45,
  },
  errorText: {
    color: "#EF8F8F",
    fontSize: 11.5,
  },
  hintText: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 11,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  optionsContainer: {
    maxHeight: "75%",
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "#1E2126",
  },
  optionsTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  optionsList: {
    flexShrink: 1,
  },
  option: {
    minHeight: 46,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
  },
  selectedOption: {
    backgroundColor: "rgba(214,167,92,0.1)",
  },
  optionText: {
    color: "#E8DCC8",
    fontSize: 14,
  },
  closeButton: {
    marginTop: 12,
    padding: 12,
    alignItems: "center",
  },
  closeButtonText: {
    color: "#D6A75C",
    fontWeight: "600",
  },
});

export default CustomInput;
