
import React from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react-native";

import CustomButton from "@/components/CustomButton";
import ImageUploader from "@/components/ImageUploader";
import { serviceSchema } from "@/lib/validation";

const COLORS = {
  background: "#0D0F12",
  surface: "#171A1F",
  border: "rgba(255,255,255,0.09)",
  text: "#FFFFFF",
  muted: "#A6A6A6",
  beige: "#D6A75C",
  danger: "#E57373",
};

export default function ServiceEditor({ service, onClose, onSave }) {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name || "",
      short_description: service?.short_description || "",
      description: service?.description || "",
      materials: service?.materials || "",
      estimated_duration: service?.estimated_duration || "",
      starting_price:
        service?.starting_price != null
          ? String(service.starting_price)
          : "",
      unit_label: service?.unit_label || "",
      image_url: service?.image_url || "",
      is_active: service?.is_active ?? true,
    },
  });

  const image = watch("image_url");
  const active = watch("is_active");

  const renderField = (name, label, options = {}) => (
    <Controller
      key={name}
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <View style={styles.field}>
          <Text style={styles.label}>{label}</Text>

          <TextInput
            value={value == null ? "" : String(value)}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={options.placeholder || ""}
            placeholderTextColor="#777777"
            multiline={options.multiline || false}
            numberOfLines={options.numberOfLines || 1}
            keyboardType={options.keyboardType || "default"}
            autoCapitalize={options.autoCapitalize || "sentences"}
            style={[
              styles.input,
              options.multiline && styles.textArea,
              errors[name] && styles.inputError,
            ]}
          />

          {options.hint ? (
            <Text style={styles.hint}>{options.hint}</Text>
          ) : null}

          {errors[name]?.message ? (
            <Text style={styles.errorText}>
              {errors[name].message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          {service ? "Редакция на услуга" : "Нова услуга"}
        </Text>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Затвори"
          style={({ pressed }) => [
            styles.closeButton,
            pressed && styles.pressed,
          ]}
        >
          <X color={COLORS.beige} size={19} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {renderField("name", "Име на услугата")}

        {renderField("short_description", "Кратко описание", {
          multiline: true,
          numberOfLines: 2,
        })}

        {renderField("description", "Пълно описание", {
          multiline: true,
          numberOfLines: 5,
        })}

        {renderField("materials", "Налични материали", {
          placeholder: "Алкантара, велур, автомобилен текстил",
        })}

        {renderField("estimated_duration", "Срок за изпълнение", {
          placeholder: "1–2 дни",
        })}

        {renderField("starting_price", "Начална цена (€)", {
          placeholder: "Оставете празно за „Цена по запитване“",
          keyboardType: "decimal-pad",
        })}

        {renderField("unit_label", "Мерна единица (по избор)", {
          placeholder: "колонка",
          hint:
            "Ако е зададена, цената е за една единица и клиентът избира количество. Празно означава цена за цялата услуга.",
        })}

        <View style={styles.imageSection}>
          <ImageUploader
            label="Снимка на услугата"
            value={image}
            isPrivate={false}
            onChange={(url) =>
              setValue("image_url", url, {
                shouldValidate: true,
              })
            }
            hint="Снимката е публична (достъпна за всички с линка)."
          />
        </View>

        <Pressable
          onPress={() =>
            setValue("is_active", !active, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          accessibilityRole="switch"
          accessibilityState={{ checked: active }}
          style={({ pressed }) => [
            styles.activeRow,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.activeTextContainer}>
            <Text style={styles.activeLabel}>
              Активна услуга
            </Text>
            <Text style={styles.hint}>
              Показва се в каталога
            </Text>
          </View>

          <View
            style={[
              styles.switch,
              active && styles.switchActive,
            ]}
          >
            <View
              style={[
                styles.switchThumb,
                active && styles.switchThumbActive,
              ]}
            />
          </View>
        </Pressable>

        <CustomButton
          title="Запази услугата"
          onPress={handleSubmit(onSave)}
          size="lg"
          fullWidth
          loading={isSubmitting}
          disabled={isSubmitting}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    minHeight: 64,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "600",
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 60,
    gap: 17,
  },
  field: {
    gap: 7,
  },
  label: {
    color: "#E8E2D8",
    fontSize: 13,
    fontWeight: "500",
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 15,
  },
  textArea: {
    minHeight: 85,
    textAlignVertical: "top",
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
  },
  hint: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  imageSection: {
    marginTop: 2,
  },
  activeRow: {
    minHeight: 68,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.03)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activeTextContainer: {
    flex: 1,
    gap: 4,
  },
  activeLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "500",
  },
  switch: {
    width: 46,
    height: 26,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    padding: 3,
  },
  switchActive: {
    backgroundColor: COLORS.beige,
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.text,
  },
  switchThumbActive: {
    alignSelf: "flex-end",
  },
  pressed: {
    opacity: 0.7,
  },
});
