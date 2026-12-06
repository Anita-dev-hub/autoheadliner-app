
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Clock,
  ShieldCheck,
} from "lucide-react-native";

const COLORS = {
  gold: "#D6A75C",
  charcoal: "#0D0F12",
  white: "#FFFFFF",
  muted: "#A1A1AA",
  border: "rgba(214,167,92,0.2)",
};

export default function ContactCta() {
  const router = useRouter();

  function handlePress() {
    router.push("/requests/new");
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>КОНТАКТ</Text>

        <Text style={styles.title}>
          Разкажете ни за вашия автомобил
        </Text>

        <Text style={styles.description}>
          Изпратете запитване със снимка на тавана и ще получите
          конкретна оферта, срок и препоръка за плат.
        </Text>

        <View style={styles.features}>
          <View style={styles.feature}>
            <Clock size={15} color={COLORS.gold} />
            <Text style={styles.featureText}>
              Отговор в рамките на един работен ден
            </Text>
          </View>

          <View style={styles.feature}>
            <ShieldCheck size={15} color={COLORS.gold} />
            <Text style={styles.featureText}>
              Работа по предварителна уговорка
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>
            Изпрати запитване
          </Text>
          <ArrowRight size={17} color={COLORS.charcoal} />
        </Pressable>
      </View>

      <Text style={styles.footer}>
        AutoRoof · Автомобилна тапицерия
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 24,
  },
  card: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 28,
    backgroundColor: "#24211C",
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  eyebrow: {
    color: COLORS.gold,
    opacity: 0.85,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 3,
  },
  title: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "500",
    lineHeight: 34,
    marginTop: 10,
  },
  description: {
    color: "rgba(255,255,255,0.58)",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },
  features: {
    gap: 12,
    marginTop: 22,
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  featureText: {
    flex: 1,
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
  },
  button: {
    minHeight: 50,
    borderRadius: 30,
    backgroundColor: COLORS.gold,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 26,
  },
  buttonText: {
    color: COLORS.charcoal,
    fontSize: 14,
    fontWeight: "700",
  },
  buttonPressed: {
    opacity: 0.75,
  },
  footer: {
    color: "rgba(255,255,255,0.25)",
    fontSize: 10,
    letterSpacing: 3,
    textAlign: "center",
    marginTop: 30,
  },
});
