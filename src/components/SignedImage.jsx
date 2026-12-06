
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { supabase } from "@/lib/supabase";

const STORAGE_BUCKET = "images";
const SIGNED_URL_SECONDS = 60;

export default function SignedImage({
  uri,
  alt,
  style,
  imageStyle,
  fittingType = "fill",
}) {
  const [src, setSrc] = useState(null);
  const [loading, setLoading] = useState(Boolean(uri));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;

    const loadImage = async () => {
      setSrc(null);
      setFailed(false);

      if (!uri || typeof uri !== "string") {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        let imageUrl = uri;

        if (!/^https?:\/\//i.test(uri)) {
          const { data, error } = await supabase.storage
            .from(STORAGE_BUCKET)
            .createSignedUrl(uri, SIGNED_URL_SECONDS);

          if (error) throw error;

          imageUrl = data?.signedUrl;

          if (!imageUrl) {
            throw new Error("Неуспешно генериране на подписан URL.");
          }
        }

        if (alive) {
          setSrc(imageUrl);
        }
      } catch (error) {
        if (alive) {
          setFailed(true);
        }
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    };

    loadImage();

    return () => {
      alive = false;
    };
  }, [uri]);

  const resizeMode =
    fittingType === "contain"
      ? "contain"
      : fittingType === "cover"
        ? "cover"
        : "stretch";

  if (failed) {
    return (
      <View style={[styles.container, styles.failed, style]}>
        <Text style={styles.message}>
          Снимката не е достъпна
        </Text>
      </View>
    );
  }

  if (loading || !src) {
    return (
      <View style={[styles.container, styles.placeholder, style]}>
        {loading ? (
          <ActivityIndicator size="small" color="#D6A75C" />
        ) : null}
      </View>
    );
  }

  return (
    <Image
      source={{ uri: src }}
      accessibilityLabel={alt || "Снимка"}
      resizeMode={resizeMode}
      style={[styles.container, style, imageStyle]}
      onError={() => setFailed(true)}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  failed: {
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 11,
    textAlign: "center",
  },
});
