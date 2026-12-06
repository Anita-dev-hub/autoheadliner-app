
import React from "react";
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";

import { BRAND, IMAGES } from "@/constants/brand";

export default function Hero() {
  const router = useRouter();

  return (
    <View style={styles.section}>
      <ImageBackground
        source={{ uri: IMAGES.hero }}
        style={styles.hero}
        resizeMode="cover"
        accessibilityLabel="Претапициран автомобилен таван"
      >
        <View style={styles.topGradient} />
        <View style={styles.sideOverlay} />

        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              Auto<Text style={styles.logoAccent}>Roof</Text>
            </Text>

            <Text style={styles.tagline}>
              {BRAND.tagline}
            </Text>
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              Ръчна изработка
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.category}>
            Автомобилна тапицерия
          </Text>

          <Text style={styles.title}>
            {BRAND.heroTitle}
          </Text>

          <Text style={styles.subtitle}>
            {BRAND.heroSubtitle}
          </Text>

          <View style={styles.buttons}>
            <Pressable
              style={styles.primaryButton}
              onPress={() => router.push("/services")}
              accessibilityRole="button"
            >
              <Text style={styles.primaryButtonText}>
                Разгледай услугите
              </Text>
              <ArrowRight size={16} color="#0D0F12" />
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => router.push("/requests/new")}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryButtonText}>
                Изпрати запитване
              </Text>
            </Pressable>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: "100%",
  },
  hero: {
    height: 540,
    width: "100%",
    justifyContent: "space-between",
    backgroundColor: "#0D0F12",
  },
  topGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13,15,18,0.48)",
  },
  sideOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13,15,18,0.25)",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 5.4,
    textTransform: "uppercase",
  },
  logoAccent: {
    color: "#D6A75C",
  },
  tagline: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 9,
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginTop: 4,
  },
  badge: {
    borderWidth: 1,
    borderColor: "rgba(214,167,92,0.4)",
    backgroundColor: "rgba(0,0,0,0.25)",
    borderRadius: 30,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: "#D6A75C",
    fontSize: 9.5,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  category: {
    color: "rgba(214,167,92,0.9)",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 12,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 38,
    fontWeight: "300",
    lineHeight: 42,
  },
  subtitle: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12,
    maxWidth: 320,
  },
  buttons: {
    marginTop: 24,
    gap: 10,
  },
  primaryButton: {
    height: 52,
    borderRadius: 30,
    backgroundColor: "#D6A75C",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: "#0D0F12",
    fontSize: 14,
    fontWeight: "600",
  },
  secondaryButton: {
    height: 52,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    backgroundColor: "rgba(0,0,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#E8DDCB",
    fontSize: 14,
    fontWeight: "500",
  },
});
