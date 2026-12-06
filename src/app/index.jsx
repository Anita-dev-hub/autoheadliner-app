
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

const COLORS = {
  background: "#0D0F12",
  surface: "#171A1F",
  primary: "#D6A75C",
  text: "#FFFFFF",
  muted: "#A7ADB5",
};

export default function Index() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>AUTOROOF</Text>
            <Text style={styles.tagline}>АВТОМОБИЛНА ТАПИЦЕРИЯ</Text>
          </View>

          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/profile")}
          >
            <Text style={styles.profileIcon}>👤</Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroVisual} />

          <View style={styles.heroOverlay}>
            <Text style={styles.eyebrow}>
              ПРОФЕСИОНАЛНО ПРЕТАПИЦИРАНЕ
            </Text>

            <Text style={styles.heroTitle}>
              Перфектният таван променя целия интериор.
            </Text>

            <Text style={styles.heroDescription}>
              Професионално претапициране на автомобилни тавани
              с внимание към всеки детайл.
            </Text>

            <Pressable
              style={styles.primaryButton}
              onPress={() => router.push("/requests")}
            >
              <Text style={styles.primaryButtonText}>
                ЗАЯВИ УСЛУГА →
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>КАКВО ПРЕДЛАГАМЕ</Text>
          <Text style={styles.sectionTitle}>Нашите услуги</Text>

          <Text style={styles.sectionDescription}>
            Възстановяваме интериора на автомобила с качествени
            материали и прецизна ръчна работа.
          </Text>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push("/services")}
          >
            <Text style={styles.secondaryButtonText}>
              РАЗГЛЕДАЙ УСЛУГИТЕ →
            </Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>НАШИТЕ ПРОЕКТИ</Text>
          <Text style={styles.sectionTitle}>
            Работата говори сама
          </Text>

          <Pressable
            style={styles.portfolioCard}
            onPress={() => router.push("/portfolio")}
          >
            <View style={styles.portfolioVisual}>
              <Text style={styles.portfolioVisualText}>
                AUTOROOF
              </Text>
            </View>

            <View style={styles.portfolioOverlay}>
              <Text style={styles.portfolioText}>
                РАЗГЛЕДАЙ ПОРТФОЛИОТО →
              </Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>
            Време е за нов интериор?
          </Text>

          <Text style={styles.contactDescription}>
            Свържи се с нас и получи предложение за твоя автомобил.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/requests")}
          >
            <Text style={styles.primaryButtonText}>
              ИЗПРАТИ ЗАПИТВАНЕ →
            </Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerLogo}>AUTOROOF</Text>
          <Text style={styles.footerText}>
            Автомобилна тапицерия
          </Text>
          <Text style={styles.copyright}>
            © AutoRoof. Всички права запазени.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 35,
  },
  header: {
    paddingHorizontal: 22,
    paddingVertical: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    color: COLORS.primary,
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: 3,
  },
  tagline: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 4,
  },
  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  profileIcon: {
    fontSize: 19,
  },
  hero: {
    marginHorizontal: 16,
    minHeight: 470,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
    justifyContent: "flex-end",
  },
  heroVisual: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#252A32",
  },
  heroOverlay: {
    padding: 23,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 15,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: "900",
    marginBottom: 15,
  },
  heroDescription: {
    color: "#E0E0E0",
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 9,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#171717",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  section: {
    paddingHorizontal: 22,
    marginTop: 48,
  },
  sectionEyebrow: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 10,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 12,
  },
  sectionDescription: {
    color: COLORS.muted,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 22,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 9,
    padding: 16,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },
  portfolioCard: {
    height: 220,
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
  },
  portfolioVisual: {
    flex: 1,
    backgroundColor: "#252A32",
    alignItems: "center",
    justifyContent: "center",
  },
  portfolioVisualText: {
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: 5,
  },
  portfolioOverlay: {
    padding: 18,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  portfolioText: {
    color: COLORS.primary,
    fontWeight: "900",
    letterSpacing: 1,
  },
  contactSection: {
    marginHorizontal: 16,
    marginTop: 50,
    padding: 24,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
  },
  contactTitle: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: "900",
    marginBottom: 12,
  },
  contactDescription: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 22,
  },
  footer: {
    alignItems: "center",
    paddingTop: 45,
    paddingBottom: 20,
  },
  footerLogo: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 3,
  },
  footerText: {
    color: COLORS.muted,
    marginTop: 7,
    fontSize: 12,
  },
  copyright: {
    color: "#656B73",
    fontSize: 10,
    marginTop: 20,
  },
});


export { default as Services } from "@/routes/_authed/services.index";
