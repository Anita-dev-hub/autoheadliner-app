
import React, { createContext, useContext, useId } from "react";
import {
  Controller,
  FormProvider,
  useFormContext,
} from "react-hook-form";

import { View, Text, StyleSheet } from "react-native";

const Form = FormProvider;

const FormFieldContext = createContext(null);
const FormItemContext = createContext(null);

function FormField({ name, ...props }) {
  return (
    <FormFieldContext.Provider value={{ name }}>
      <Controller name={name} {...props} />
    </FormFieldContext.Provider>
  );
}

function useFormField() {
  const fieldContext = useContext(FormFieldContext);
  const itemContext = useContext(FormItemContext);

  if (!fieldContext) {
    throw new Error("useFormField must be used inside FormField.");
  }

  if (!itemContext) {
    throw new Error("useFormField must be used inside FormItem.");
  }

  const formContext = useFormContext();

  if (!formContext) {
    throw new Error("Form components must be inside Form.");
  }

  const { getFieldState, formState } = formContext;
  const fieldState = getFieldState(fieldContext.name, formState);
  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
}

function FormItem({ children, style }) {
  const id = useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <View style={[styles.item, style]}>
        {children}
      </View>
    </FormItemContext.Provider>
  );
}

function FormLabel({ children, style, ...props }) {
  const { error } = useFormField();

  return (
    <Text
      {...props}
      style={[
        styles.label,
        error && styles.errorText,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

function FormControl({ children }) {
  const { error } = useFormField();

  if (typeof children === "function") {
    return children({ error });
  }

  return <>{children}</>;
}

function FormDescription({ children, style }) {
  useFormField();

  return (
    <Text style={[styles.description, style]}>
      {children}
    </Text>
  );
}

function FormMessage({ children, style }) {
  const { error } = useFormField();
  const message = error?.message
    ? String(error.message)
    : children;

  if (!message) return null;

  return (
    <Text style={[styles.message, style]}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  item: {
    gap: 8,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  description: {
    color: "#9297A1",
    fontSize: 13,
  },
  message: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "500",
  },
  errorText: {
    color: "#EF4444",
  },
});

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
};
