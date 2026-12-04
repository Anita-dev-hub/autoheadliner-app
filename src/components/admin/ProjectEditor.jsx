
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
import { projectSchema } from "@/lib/validation";

const COLORS = {
  background: "#0D0F12",
  surface: "#171A1F",
  border: "rgba(255,255,255,0.09)",
  text: "#FFFFFF",
  muted: "#A6A6A6",
  beige: "#D6A75C",
  danger: "#E57373",
};

export default function ProjectEditor({ project, onClose, onSave }) {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      car_brand: project?.car_brand || "",
      car_model: project?.car_model || "",
      manufacturing_year:
        project?.manufacturing_year != null
          ? String(project.manufacturing_year)
          : "",
      service_type: project?.service_type || "",
      material: project?.material || "",
      description: project?.description || "",
      completed_at: project?.completed_at || "",
      before_image_url: project?.before_image_url || "",
      after_image_url: project?.after_image_url || "",
    },
  });

  const before = watch("before_image_url");
  const after = watch("after_image_url");

  const renderField = (
    name,
    label,
    options = {}
  ) => (
    <Controller
      key={name}
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <View style={styles.field}>
          <Text style={styles.label}>{label}</Text>

          <TextInput
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={options.placeholder || ""}
            placeholderTextColor="#777777"
            multiline={options.multiline || false}
            numberOfLines={options.numberOfLines || 1}
            keyboardType={options.keyboardType || "default"}
            maxLength={options.maxLength}
            autoCapitalize={options.autoCapitalize || "sentences"}
            style={[
              styles.input,
              options.multiline && styles.textArea,
              errors[name] && styles.inputError,
            ]}
          />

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
          {project ? "Редакция на проект" : "Нов проект"}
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
        <View style={styles.row}>
          <View style={styles.half}>
            {renderField("car_brand", "Марка")}
          </View>

          <View style={styles.half}>
            {renderField("car_model", "Модел")}
          </View>
        </View>

        {renderField("manufacturing_year", "Година на производство", {
          keyboardType: "number-pad",
          maxLength: 4,
        })}

        {renderField("service_type", "Вид услуга", {
          placeholder: "Претапициране на таван",
        })}

        {renderField("material", "Използван материал", {
          placeholder: "Алкантара, графит",
        })}

        {renderField("description", "Описание", {
          multiline: true,
          numberOfLines: 4,
        })}

        {renderField("completed_at", "Дата на завършване", {
          placeholder: "YYYY-MM-DD",
        })}

        <View style={styles.imageSection}>
          <ImageUploader
            label="Снимка преди"
            value={before}
            isPrivate={false}
            onChange={(url) =>
              setValue("before_image_url", url, {
                shouldValidate: true,
              })
            }
            hint="Публична снимка."
          />

          <ImageUploader
            label="Снимка след"
            value={after}
            isPrivate={false}
            onChange={(url) =>
              setValue("after_image_url", url, {
                shouldValidate: true,
              })
            }
            hint="Публична снимка."
          />
        </View>

        <CustomButton
          title="Запази проекта"
          onPress={handleSubmit(onSave)}
          loading={isSubmitting}
          disabled={isSubmitting}
          size="lg"
          fullWidth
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
    gap: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  half: {
    flex: 1,
  },
  field: {
    gap: 7,
    marginBottom: 2,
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
    minHeight: 110,
    textAlignVertical: "top",
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
  },
  imageSection: {
    gap: 18,
  },
  pressed: {
    opacity: 0.7,
  },
});
