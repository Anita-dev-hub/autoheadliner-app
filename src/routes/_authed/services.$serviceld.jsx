
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Clock, Layers, Sparkles } from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import CustomButton from "@/components/CustomButton";
import { formatPrice } from "@/lib/format";

const COLORS = {
  background: "#0D0F12",
  card: "rgba(255,255,255,0.025)",
  border: "rgba(255,255,255,0.07)",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.45)",
  gold: "#D6A75C",
  beige: "#E8DDCB",
};

export default function ServiceDetailsPage() {
  const { serviceId } = useLocalSearchParams();
  const router = useRouter();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadService = async () => {
      if (!serviceId || typeof serviceId !== "string") {
        setError("Невалиден идентификатор на услугата.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const { data, error: queryError } = await supabase
          .from("services")
          .select("*")
          .eq("id", serviceId)
          .eq("is_active", true)
          .maybeSingle();

        if (queryError) throw queryError;

        if (active) {
          setService(data || null);
          if (!data) setError("Услугата не е намерена.");
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Услугата не може да бъде заредена.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadService();

    return () => {
      active = false;
    };
  }, [serviceId]);

  if (loading) {
    return (
      <View style={styles.container}>
        <PageHeader title="Услуга" back />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
        </View>
      </View>
    );
  }

  if (error || !service) {
    return (
      <View style={styles.container}>
        <PageHeader title="Услуга" back />
        <View style={styles.emptyContainer}>
          <EmptyState
            title="Услугата не е намерена"
            description={error || "Възможно е да е премахната от каталога."}
            action={
              <CustomButton onPress={() => router.replace("/services")}>
                Към услугите
              </CustomButton>
            }
          />
        </View>
      </View>
    );
  }

  const materials = (service.materials || "")
    .split(",")
    .map((material) => material.trim())
    .filter(Boolean);

  const description =
    service.description ||
    service.short_description ||
    "Описание предстои.";

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.hero}>
          {service.image_url ? (
            <Image
              source={{ uri: service.image_url }}
              style={styles.heroImage}
              resizeMode="cover"
              accessibilityLabel={service.name}
            />
          ) : (
            <View style={styles.imagePlaceholder} />
          )}

          <View style={styles.heroOverlay} />

          <View style={styles.heroHeader}>
            <PageHeader title="" back transparent />
          </View>

          <View style={styles.heroTitleContainer}>
            <Text style={styles.overline}>УСЛУГА</Text>
            <Text style={styles.heroTitle}>{service.name}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Цена</Text>
              <Text style={styles.price}>
                {formatPrice(service.starting_price, service.unit_label)}
              </Text>

              {service.unit_label &&
              Number(service.starting_price) > 0 ? (
                <Text style={styles.infoHint}>
                  Цена за една {service.unit_label}. Броят се избира при заявка.
                </Text>
              ) : null}
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Срок</Text>
              <Text style={styles.duration}>
                {service.estimated_duration || "По договаряне"}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Sparkles size={15} color={COLORS.gold} />
              <Text style={styles.sectionTitle}>Описание</Text>
            </View>

            <Text style={styles.description}>{description}</Text>
          </View>

          {materials.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Layers size={15} color={COLORS.gold} />
                <Text style={styles.sectionTitle}>
                  Налични материали
                </Text>
              </View>

              <View style={styles.materials}>
                {materials.map((material, index) => (
                  <View key={`${material}-${index}`} style={styles.materialTag}>
                    <Text style={styles.materialText}>{material}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.notice}>
            <Clock size={15} color="rgba(214,167,92,0.8)" />
            <Text style={styles.noticeText}>
              Срокът зависи от състоянието на основата и избрания плат.
              Уточнява се при оглед.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomAction}>
        <CustomButton
          size="lg"
          fullWidth
          onPress={() =>
            router.push({
              pathname: "/requests/new",
              params: { serviceId: service.id },
            })
          }
        >
          Изпрати запитване
        </CustomButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    flex: 1,
    paddingTop: 24,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  hero: {
    height: 300,
    position: "relative",
    justifyContent: "flex-end",
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#252A32",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13,15,18,0.43)",
    borderBottomWidth: 0,
  },
  heroHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  heroTitleContainer: {
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  overline: {
    marginBottom: 7,
    color: "rgba(214,167,92,0.9)",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2.8,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "600",
    lineHeight: 37,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  infoGrid: {
    flexDirection: "row",
    gap: 10,
  },
  infoCard: {
    flex: 1,
    minHeight: 88,
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  infoLabel: {
    color: "rgba(255,255,255,0.38)",
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  price: {
    marginTop: 6,
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: "700",
  },
  duration: {
    marginTop: 6,
    color: COLORS.beige,
    fontSize: 13,
    fontWeight: "600",
  },
  infoHint: {
    marginTop: 5,
    color: COLORS.muted,
    fontSize: 10.5,
    lineHeight: 15,
  },
  section: {
    marginTop: 25,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  description: {
    color: "rgba(255,255,255,0.62)",
    fontSize: 13,
    lineHeight: 22,
  },
  materials: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  materialTag: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  materialText: {
    color: "rgba(232,221,203,0.85)",
    fontSize: 11.5,
  },
  notice: {
    marginTop: 24,
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.02)",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },
  noticeText: {
    flex: 1,
    color: "rgba(255,255,255,0.45)",
    fontSize: 11.5,
    lineHeight: 18,
  },
  bottomAction: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 28,
    backgroundColor: "rgba(13,15,18,0.97)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
  },
});
