
import React, {
  createContext,
  useContext,
  useMemo,
} from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Minus } from "lucide-react-native";

const OTPContext = createContext(null);

const InputOTP = React.forwardRef(
  (
    {
      value = "",
      onChange,
      maxLength = 6,
      disabled = false,
      autoFocus = false,
      keyboardType = "number-pad",
      secure = false,
      containerClassName,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const normalizedValue = String(value).slice(0, maxLength);

    const slots = useMemo(
      () =>
        Array.from({ length: maxLength }, (_, index) => ({
          char: normalizedValue[index] || "",
          isActive: index === normalizedValue.length,
        })),
      [normalizedValue, maxLength]
    );

    const contextValue = {
      slots,
      maxLength,
      disabled,
      secure,
    };

    return (
      <OTPContext.Provider value={contextValue}>
        <View
          style={[styles.container, style]}
        >
          <TextInput
            ref={ref}
            value={normalizedValue}
            onChangeText={(text) =>
              onChange?.(text.replace(/\s/g, "").slice(0, maxLength))
            }
            maxLength={maxLength}
            editable={!disabled}
            autoFocus={autoFocus}
            keyboardType={keyboardType}
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            caretHidden
            selectionColor="transparent"
            style={styles.hiddenInput}
            {...props}
          />
          <View style={styles.slotsContainer}>
            {slots.map((slot, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                onPress={() => {}}
              />
            ))}
          </View>
        </View>
      </OTPContext.Provider>
    );
  }
);

InputOTP.displayName = "InputOTP";

const InputOTPGroup = React.forwardRef(
  ({ children, style }, ref) => (
    <View ref={ref} style={[styles.group, style]}>
      {children}
    </View>
  )
);

InputOTPGroup.displayName = "InputOTPGroup";

const InputOTPSlot = React.forwardRef(
  ({ index, style }, ref) => {
    const context = useContext(OTPContext);

    if (!context) {
      throw new Error("InputOTPSlot must be inside InputOTP.");
    }

    const slot = context.slots[index];

    if (!slot) return null;

    return (
      <View
        ref={ref}
        style={[
          styles.slot,
          slot.isActive && styles.activeSlot,
          context.disabled && styles.disabledSlot,
          style,
        ]}
      >
        <Text style={styles.slotText}>
          {context.secure && slot.char ? "•" : slot.char}
        </Text>
        {slot.isActive && !context.disabled ? (
          <View style={styles.caret} />
        ) : null}
      </View>
    );
  }
);

InputOTPSlot.displayName = "InputOTPSlot";

const InputOTPSeparator = React.forwardRef(
  ({ style }, ref) => (
    <View
      ref={ref}
      style={[styles.separator, style]}
    >
      <Minus size={16} color="#9297A1" />
    </View>
  )
);

InputOTPSeparator.displayName = "InputOTPSeparator";

const styles = StyleSheet.create({
  container: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  hiddenInput: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
  slotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  group: {
    flexDirection: "row",
    alignItems: "center",
  },
  slot: {
    width: 40,
    height: 44,
    borderWidth: 1,
    borderColor: "#454951",
    borderRadius: 7,
    backgroundColor: "#202329",
    alignItems: "center",
    justifyContent: "center",
  },
  activeSlot: {
    borderColor: "#D6A75C",
    borderWidth: 2,
  },
  disabledSlot: {
    opacity: 0.5,
  },
  slotText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  caret: {
    position: "absolute",
    width: 1,
    height: 20,
    backgroundColor: "#D6A75C",
  },
  separator: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
});

export {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
};
