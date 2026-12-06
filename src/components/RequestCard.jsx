
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Car, ChevronRight } from "lucide-react-native";

import StatusBadge from "@/components/StatusBadge";
import { formatDateShort, formatEuro } from "@/lib/format";

export default function RequestCard({ request }) {
  const router = useRouter();

  if (!request?.id) return null;

  const carName = [
    request.car_brand,
    request.car_model,
  ]
    .filter(Boolean)
    .join(" ");

  const openRequest = () => {
    router.push({
      pathname: "/requests/[requestId]",
      params: { requestId: String(request.id) },
    });
  };

  return (
    <Pressable
      onPress={openRequest}
      accessibilityRole="button"
      accessibilityLabel={`Отвори заявка за ${carName}`}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconContainer}>
        <Car size={21} color="#D6A75C" strokeWidth={1.6} />
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.carName} numberOfLines={1}>
            {carName || "Автомобил"}
          </Text>

          {request.manufacturing_year ? (
            <Text style={styles.year}>
              {request.manufacturing_year}
            </Text>
          ) : null}
        </View>

        <Text style={styles.serviceName} numberOfLines={1}>
          {request.service_name || "Услуга по запитване"}
        </Text>

        <View style={styles.metaRow}>
          <StatusBadge status={request.status} />

          {request.created_date ? (
            <Text style={styles.date}>
              {formatDateShort(request.created_date)}
            </Text>
          ) : null}

          {request.total_price ? (
            <Text style={styles.price}>
              {formatEuro(request.total_price)}
            </Text>
          ) : null}
        </View>
      </View>

      <ChevronRight
        size={17}
        color="rgba(255,255,255,0.25)"
        style={styles.chevron}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  iconContainer: {
    width: 44,
    height: 44,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(214,167,92,0.2)",
    backgroundColor: "rgba(214,167,92,0.07)",
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  carName: {
    flexShrink: 1,
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "600",
  },
  year: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
  },
  serviceName: {
    marginTop: 3,
    color: "rgba(255,255,255,0.45)",
    fontSize: 11.5,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 9,
  },
  date: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 10.5,
  },
  price: {
    marginLeft: "auto",
    color: "#D6A75C",
    fontSize: 11,
    fontWeight: "600",
  },
  chevron: {
    flexShrink: 0,
  },
  pressed: {
    opacity: 0.75,
  },
});
