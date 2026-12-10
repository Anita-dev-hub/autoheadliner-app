
import React, { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Minus, Plus, Check, X } from "lucide-react-native";

import ImageUploader from "@/components/ImageUploader";
import { formatEuro, formatPrice, pluralizeUnit } from "@/lib/format";
import { requestSchema } from "@/lib/validation";

const MAX_QUANTITY = 50;

const EMPTY = {
  customer_name: "",
  customer_phone: "",
  vehicle_make: "",
  vehicle_model: "",
  vehicle_year: "",
  service_id: "",
  quantity: "1",
  materials: "",
  description: "",
  preferred_date: "",
  image_url: "",
};

function FormField({
  control,
  name,
  label,
  placeholder,
  error,
  multiline = false,
  keyboardType = "default",
  maxLength,
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            value={value ?? ""}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor="rgba(255,255,255,0.3)"
            keyboardType={keyboardType}
            multiline={multiline}
            maxLength={maxLength}
            textAlignVertical={multiline ? "top" : "center"}
            autoCapitalize={name === "phone" ? "none" : "sentences"}
            style={[
              styles.input,
              multiline && styles.textarea,
              error && styles.inputError,
            ]}
          />
        )}
      />

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
    </View>
  );
}

function ServiceSelector({ services, value, onChange, error }) {
  const [visible, setVisible] = useState(false);

  const selectedService = services.find(
    (service) => service.id === value
  );

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Вид услуга</Text>

      <Pressable
        onPress={() => setVisible(true)}
        style={[
          styles.selectButton,
          error && styles.inputError,
        ]}
        accessibilityRole="button"
      >
        <Text
          style={[
            styles.selectText,
            !selectedService && styles.placeholder,
          ]}
        >
          {selectedService?.name || "Изберете услуга"}
        </Text>
        <ChevronDown size={18} color="#D6A75C" />
      </Pressable>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Изберете услуга
              </Text>

              <Pressable
                onPress={() => setVisible(false)}
                hitSlop={10}
              >
                <X size={22} color="#E8DDCB" />
              </Pressable>
            </View>

            <ScrollView>
              {services.map((service) => {
                const isSelected = service.id === value;
                const hasPrice =
                  service.unit_label &&
                  Number(service.starting_price) > 0;

                return (
                  <Pressable
                    key={service.id}
                    onPress={() => {
                      onChange(service.id);
                      setVisible(false);
                    }}
                    style={styles.serviceOption}
                  >
                    <View style={styles.serviceOptionText}>
                      <Text style={styles.serviceName}>
                        {service.name}
                      </Text>

                      {hasPrice ? (
                        <Text style={styles.servicePrice}>
                          {formatPrice(
                            service.starting_price,
                            service.unit_label
                          )}
                        </Text>
                      ) : null}
                    </View>

                    {isSelected ? (
                      <Check size={19} color="#D6A75C" />
                    ) : null}
                  </Pressable>
                );
              })}

              {services.length === 0 ? (
                <Text style={styles.emptyServices}>
                  Няма налични услуги.
                </Text>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function RequestForm({
  initialValues,
  services = [],
  onSubmit,
  submitLabel = "Изпрати запитване",
  disabled = false,
}) {
  const safeServices = Array.isArray(services)
    ? services
    : [];

  const formValues = useMemo(
    () => ({
      ...EMPTY,
      ...(initialValues || {}),
      phone: initialValues?.phone ?? "",
      image_url: initialValues?.image_url ?? "",
    }),
    [initialValues]
  );

  const [image, setImage] = useState(formValues.image_url);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: formValues,
  });

  useEffect(() => {
    reset(formValues);
    setImage(formValues.image_url);
  }, [formValues, reset]);

  const serviceId = watch("service_id");
  const quantity = watch("quantity");

  const selectedService = useMemo(
    () =>
      safeServices.find(
        (service) => service.id === serviceId
      ),
    [safeServices, serviceId]
  );

  const unit = selectedService?.unit_label || "";
  const unitPrice =
    Number(selectedService?.starting_price) || 0;

  const isPerUnit = Boolean(unit) && unitPrice > 0;

  const quantityNumber = Number(quantity);
  const qty = Number.isFinite(quantityNumber)
    ? Math.min(
        MAX_QUANTITY,
        Math.max(1, Math.trunc(quantityNumber))
      )
    : 1;

  const changeQuantity = (next) => {
    const nextValue = Math.min(
      MAX_QUANTITY,
      Math.max(1, next)
    );

    setValue("quantity", String(nextValue), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleImageChange = (url) => {
    setImage(url);

    setValue("image_url", url ?? "", {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const submitForm = handleSubmit(async (values) => {
    await onSubmit({
      ...values,
      phone: String(values.phone ?? "").trim(),
      image_url: image || values.image_url || "",
    });
  });

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FormField
          control={control}
          name="customer_name"
          label="Име и фамилия"
          placeholder="Мария Иванова"
          error={errors.customer_name?.message}
        />

        <FormField
          control={control}
          name="phone"
          label="Телефон"
          placeholder="+359 88 123 4567"
          keyboardType="phone-pad"
          error={errors.phone?.message}
        />

        <View style={styles.row}>
          <View style={styles.halfField}>
            <FormField
              control={control}
              name="car_brand"
              label="Марка"
              placeholder="BMW"
              error={errors.car_brand?.message}
            />
          </View>

          <View style={styles.halfField}>
            <FormField
              control={control}
              name="car_model"
              label="Модел"
              placeholder="520d"
              error={errors.car_model?.message}
            />
          </View>
        </View>

        <FormField
          control={control}
          name="manufacturing_year"
          label="Година на производство"
          placeholder="2014"
          keyboardType="numeric"
          maxLength={4}
          error={errors.manufacturing_year?.message}
        />

        <Controller
          control={control}
          name="service_id"
          render={({ field: { value, onChange } }) => (
            <ServiceSelector
              services={safeServices}
              value={value}
              onChange={onChange}
              error={errors.service_id?.message}
            />
          )}
        />

        {isPerUnit ? (
          <View style={styles.quantityCard}>
            <View style={styles.quantityHeader}>
              <View>
                <Text style={styles.quantityLabel}>
                  Брой {pluralizeUnit(unit)}
                </Text>
                <Text style={styles.unitPrice}>
                  {formatPrice(unitPrice, unit)}
                </Text>
              </View>

              <View style={styles.quantityControls}>
                <Pressable
                  onPress={() => changeQuantity(qty - 1)}
                  disabled={qty <= 1}
                  style={[
                    styles.quantityButton,
                    qty <= 1 && styles.disabledButton,
                  ]}
                  accessibilityLabel="Намали броя"
                >
                  <Minus size={16} color="#E8DDCB" />
                </Pressable>

                <Text style={styles.quantityValue}>
                  {qty}
                </Text>

                <Pressable
                  onPress={() => changeQuantity(qty + 1)}
                  disabled={qty >= MAX_QUANTITY}
                  style={[
                    styles.quantityButton,
                    qty >= MAX_QUANTITY && styles.disabledButton,
                  ]}
                  accessibilityLabel="Увеличи броя"
                >
                  <Plus size={16} color="#E8DDCB" />
                </Pressable>
              </View>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>
                Крайна сума ({qty} × {formatEuro(unitPrice)})
              </Text>

              <Text style={styles.totalPrice}>
                {formatEuro(qty * unitPrice)}
              </Text>
            </View>

            <Text style={styles.priceNote}>
              Ориентировъчна сума. Уточнява се при оглед на автомобила.
            </Text>
          </View>
        ) : null}

        <FormField
          control={control}
          name="material"
          label="Предпочитан плат или материал"
          placeholder="Алкантара, светъл бежов нюанс"
          error={errors.material?.message}
        />

        <FormField
          control={control}
          name="description"
          label="Описание"
          placeholder="Опишете състоянието на тавана и какво желаете да се направи."
          multiline
          error={errors.description?.message}
        />

        <FormField
          control={control}
          name="appointment_date"
          label="Предпочитана дата"
          placeholder="ГГГГ-ММ-ДД"
          error={errors.appointment_date?.message}
        />

        <Controller
          control={control}
          name="image_url"
          render={({ field: { value } }) => (
            <ImageUploader
              label="Снимка на автомобилния таван"
              value={value || image}
              onChange={handleImageChange}
              hint="Снимката се съхранява частно и се вижда само от вас и от работилницата."
            />
          )}
        />

        {errors.image_url?.message ? (
          <Text style={styles.errorText}>
            {errors.image_url.message}
          </Text>
        ) : null}

        <Pressable
          onPress={submitForm}
          disabled={isSubmitting || disabled}
          style={[
            styles.submitButton,
            (isSubmitting || disabled) && styles.submitDisabled,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting || disabled
              ? "Изпращане..."
              : submitLabel}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  form: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 44,
    gap: 16,
  },
  field: {
    gap: 7,
  },
  label: {
    color: "#E8DDCB",
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.04)",
    paddingHorizontal: 14,
    color: "#FFFFFF",
    fontSize: 14,
  },
  textarea: {
    minHeight: 110,
    paddingTop: 12,
  },
  inputError: {
    borderColor: "#D66B6B",
  },
  errorText: {
    color: "#E58A8A",
    fontSize: 11,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  selectButton: {
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.04)",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  placeholder: {
    color: "rgba(255,255,255,0.3)",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  modalContent: {
    maxHeight: "75%",
    backgroundColor: "#1E2126",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 16,
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
  serviceOption: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.1)",
    paddingVertical: 10,
  },
  serviceOptionText: {
    flex: 1,
    gap: 4,
  },
  serviceName: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  servicePrice: {
    color: "#D6A75C",
    fontSize: 12,
  },
  emptyServices: {
    color: "rgba(255,255,255,0.5)",
    paddingVertical: 20,
    textAlign: "center",
  },
  quantityCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(214,167,92,0.25)",
    backgroundColor: "rgba(214,167,92,0.06)",
    padding: 16,
  },
  quantityHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  quantityLabel: {
    color: "rgba(214,167,92,0.8)",
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  unitPrice: {
    color: "rgba(232,221,203,0.6)",
    fontSize: 11.5,
    marginTop: 5,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.05)",
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    opacity: 0.4,
  },
  quantityValue: {
    width: 28,
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "300",
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
    marginTop: 14,
    paddingTop: 12,
  },
  totalLabel: {
    flex: 1,
    color: "rgba(255,255,255,0.5)",
    fontSize: 11,
  },
  totalPrice: {
    color: "#D6A75C",
    fontSize: 15,
    fontWeight: "600",
  },
  priceNote: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 10.5,
    lineHeight: 16,
    marginTop: 8,
  },
  submitButton: {
    minHeight: 52,
    borderRadius: 28,
    backgroundColor: "#D6A75C",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  submitDisabled: {
    opacity: 0.55,
  },
  submitButtonText: {
    color: "#0D0F12",
    fontSize: 14,
    fontWeight: "700",
  },
});
