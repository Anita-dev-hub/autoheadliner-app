
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import CustomButton from "@/components/CustomButton";
import ImageUploader from "@/components/ImageUploader";
import { profileSchema } from "@/lib/validation";
import { useAuth } from "@/lib/AuthContext";

const COLORS = {
  background: "#0D0F12",
  card: "#171A1F",
  border: "rgba(255,255,255,0.1)",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.48)",
  gold: "#D6A75C",
  danger: "#E0A1A1",
};

export default function EditProfilePage() {
  const { user, refresh } = useAuth();
  const router = useRouter();

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatar, setAvatar] = useState(user?.avatar_url || "");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFullName(user?.full_name || "");
    setPhone(user?.phone || "");
    setAvatar(user?.avatar_url || "");
  }, [user]);

  const onSubmit = async () => {
    setErrors({});

    const values = {
      full_name: fullName.trim(),
      phone: phone.trim(),
      avatar_url: avatar || "",
    };

    const validation = profileSchema.safeParse(values);

    if (!validation.success) {
      const fieldErrors = {};

      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });

      setErrors(fieldErrors);
      return;
    }

    if (!user?.id) {
      setErrors({ general: "Няма активна потребителска сесия." });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: values.full_name,
          phone: values.phone,
          avatar_url: values.avatar_url || null,
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      await refresh();
      router.replace("/profile");
    } catch (err) {
      setErrors({
        general: err?.message || "Профилът не беше обновен.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <PageHeader title="Редактирай профила" back />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ImageUploader
          label="Профилна снимка"
          value={avatar}
          isPrivate={false}
          onChange={setAvatar}
          hint="Публична снимка. Не е задължителна."
        />

        <View style={styles.field}>
          <Text style={styles.label}>Име и фамилия</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Име и фамилия"
            placeholderTextColor={COLORS.muted}
            autoCapitalize="words"
            style={styles.input}
          />
          {errors.full_name ? (
            <Text style={styles.fieldError}>{errors.full_name}</Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Телефон</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+359 88 123 4567"
            placeholderTextColor={COLORS.muted}
            keyboardType="phone-pad"
            style={styles.input}
          />
          {errors.phone ? (
            <Text style={styles.fieldError}>{errors.phone}</Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Имейл</Text>
          <TextInput
            value={user?.email || ""}
            editable={false}
            selectTextOnFocus={false}
            style={[styles.input, styles.disabledInput]}
          />
          <Text style={styles.hint}>
            Имейлът не може да се променя от тази страница.
          </Text>
        </View>

        {errors.general ? (
          <Text style={styles.generalError}>{errors.general}</Text>
        ) : null}

        <View style={styles.submit}>
          <CustomButton
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
            onPress={onSubmit}
          >
            Запази промените
          </CustomButton>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 80,
    gap: 18,
  },
  field: {
    gap: 7,
  },
  label: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    color: COLORS.text,
    fontSize: 14,
  },
  disabledInput: {
    color: COLORS.muted,
    opacity: 0.75,
  },
  hint: {
    color: COLORS.muted,
    fontSize: 11,
  },
  fieldError: {
    color: COLORS.danger,
    fontSize: 11,
  },
  generalError: {
    color: COLORS.danger,
    fontSize: 12,
  },
  submit: {
    paddingTop: 8,
  },
});
