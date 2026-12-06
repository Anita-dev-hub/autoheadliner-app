
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  Camera,
  ImagePlus,
  X,
} from "lucide-react-native";

import SignedImage from "@/components/SignedImage";
import { uploadImage } from "@/lib/upload";

const MAX_FILE_SIZE = 8 * 1024 * 1024;

export default function ImageUploader({
  value,
  onChange,
  label = "Снимка",
  hint = "JPG или PNG, до 8 MB",
  isPrivate = true,
  style,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleImage = async (asset) => {
    if (!asset?.uri) return;

    setError(null);

    const mimeType = asset.mimeType?.toLowerCase();

    if (
      mimeType &&
      !["image/jpeg", "image/png"].includes(mimeType)
    ) {
      setError("Моля, изберете JPG или PNG изображение.");
      return;
    }

    if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
      setError("Снимката трябва да бъде до 8 MB.");
      return;
    }

    setUploading(true);

    try {
      // uploadImage трябва да приема Expo ImagePicker asset или URI.
      const uploadedUrl = await uploadImage(asset, { isPrivate });

      if (!uploadedUrl || typeof uploadedUrl !== "string") {
        throw new Error("Сървърът не върна адрес на снимката.");
      }

      onChange?.(uploadedUrl);
    } catch (uploadError) {
      setError(
        uploadError?.message ||
          "Качването не успя. Опитайте отново."
      );
    } finally {
      setUploading(false);
    }
  };

  const selectFromGallery = async () => {
    try {
      setError(null);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError("Необходимо е разрешение за достъп до галерията.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.9,
      });

      if (!result.canceled && result.assets?.[0]) {
        await handleImage(result.assets[0]);
      }
    } catch (pickerError) {
      setError(
        pickerError?.message || "Галерията не може да бъде отворена."
      );
    }
  };

  const takePhoto = async () => {
    try {
      setError(null);

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        setError("Необходимо е разрешение за използване на камерата.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.9,
      });

      if (!result.canceled && result.assets?.[0]) {
        await handleImage(result.assets[0]);
      }
    } catch (cameraError) {
      setError(
        cameraError?.message || "Камерата не може да бъде отворена."
      );
    }
  };

  const removeImage = () => {
    if (uploading) return;

    onChange?.("");
    setError(null);
  };

  return (
    <View style={[styles.container, style]}>
      {label ? (
        <Text style={styles.label}>{label}</Text>
      ) : null}

      {value ? (
        <View style={styles.previewContainer}>
          <View style={styles.preview}>
            {isPrivate ? (
              <SignedImage
                uri={value}
                alt="Прикачена снимка"
                style={styles.image}
                imageStyle={styles.image}
              />
            ) : (
              <Image
                source={{ uri: value }}
                accessibilityLabel="Прикачена снимка"
                style={styles.image}
                resizeMode="cover"
              />
            )}
          </View>

          <Pressable
            onPress={removeImage}
            disabled={uploading}
            accessibilityRole="button"
            accessibilityLabel="Премахни снимката"
            style={styles.removeButton}
          >
            <X size={17} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : (
        <View style={styles.actions}>
          <Pressable
            onPress={takePhoto}
            disabled={uploading}
            style={({ pressed }) => [
              styles.uploadButton,
              pressed && styles.pressed,
              uploading && styles.disabled,
            ]}
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#D6A75C" />
            ) : (
              <Camera size={21} color="#D6A75C" />
            )}
            <Text style={styles.uploadText}>Направи снимка</Text>
          </Pressable>

          <Pressable
            onPress={selectFromGallery}
            disabled={uploading}
            style={({ pressed }) => [
              styles.uploadButton,
              pressed && styles.pressed,
              uploading && styles.disabled,
            ]}
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#D6A75C" />
            ) : (
              <ImagePlus size={21} color="#D6A75C" />
            )}
            <Text style={styles.uploadText}>От галерията</Text>
          </Pressable>
        </View>
      )}

      {uploading ? (
        <View style={styles.uploadingRow}>
          <ActivityIndicator size="small" color="#D6A75C" />
          <Text style={styles.hint}>Качване на снимката...</Text>
        </View>
      ) : null}

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 8,
  },
  label: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  previewContainer: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  preview: {
    height: 192,
    width: "100%",
    backgroundColor: "#171A1F",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  removeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  uploadButton: {
    flex: 1,
    height: 92,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  uploadText: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 11.5,
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.5,
  },
  uploadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hint: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 11,
  },
  error: {
    color: "#EF8F8F",
    fontSize: 11.5,
  },
});
