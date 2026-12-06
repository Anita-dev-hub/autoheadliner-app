
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";

import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";

export default function FeaturedServices({ services }) {
  const router = useRouter();

  if (!Array.isArray(services) || services.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <SectionHeading
        overline="Услуги"
        title="Какво правим"
        action={
          <Pressable
            onPress={() => router.push("/services")}
            style={styles.action}
            accessibilityRole="button"
            accessibilityLabel="Всички услуги"
          >
            <Text style={styles.actionText}>Всички</Text>
            <ChevronRight size={14} color="#D6A75C" />
          </Pressable>
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.servicesList}
        keyboardShouldPersistTaps="handled"
      >
        {services.map((service) => (
          <View
            key={service.id ?? service.name}
            style={styles.cardWrapper}
          >
            <ServiceCard
              service={service}
              variant="tile"
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 40,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingBottom: 4,
  },
  actionText: {
    color: "#D6A75C",
    fontSize: 11.5,
    fontWeight: "500",
  },
  servicesList: {
    paddingHorizontal: 20,
    paddingBottom: 4,
    gap: 12,
  },
  cardWrapper: {
    flexShrink: 0,
  },
});
