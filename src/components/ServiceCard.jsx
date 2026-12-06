
import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowUpRight } from "lucide-react-native";

import { formatPrice } from "@/lib/format";

export default function ServiceCard({
  service,
  variant = "row",
}) {
  const router = useRouter();

  if (!service?.id) return null;

  const openService = () => {
    router.push({
      pathname: "/services/[serviceId]",
      params: { serviceId: String(service.id) },
    });
  };

  const price = formatPrice(
    service.starting_price,
    service.unit_label
  );

  if (variant === "tile") {
    return (
      <Pressable
        onPress={openService}
        accessibilityRole="button"
        accessibilityLabel={`Отвори услуга ${service.name}`}
        style={({ pressed }) => [
          styles.tile,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.tileImageContainer}>
          {service.image_url ? (
            <Image
              source={{ uri: service.image_url }}
              accessibilityLabel={service.name}
              style={styles.tileImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder} />
          )}

          <View style={styles.tileOverlay} />
        </View>

        <View style={styles.tileContent}>
          <Text style={styles.tileTitle} numberOfLines={2}>
            {service.name}
          </Text>

          <Text style={styles.tilePrice}>
            {price}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={openService}
      accessibilityRole="button"
      accessibilityLabel={`Отвори услуга ${service.name}`}
      style={({ pressed }) => [
        styles.row,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.rowImageContainer}>
        {service.image_url ? (
          <Image
            source={{ uri: service.image_url }}
            accessibilityLabel={service.name}
            style={styles.rowImage}
            resizeMode="cover"
          />
        ) : null}
      </View>

      <View style={styles.rowContent}>
        <View style={styles.rowTitleContainer}>
          <Text style={styles.rowTitle} numberOfLines={2}>
            {service.name}
          </Text>

          <ArrowUpRight
            size={17}
            color="rgba(255,255,255,0.3)"
          />
        </View>

        {service.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {service.description}
          </Text>
        ) : null}

        <Text style={styles.rowPrice}>
          {price}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 232,
    flexShrink: 0,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "#202328",
  },
  tileImageContainer: {
    height: 142,
    width: "100%",
    position: "relative",
    backgroundColor: "#292D33",
  },
  tileImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#292D33",
  },
  tileOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.28)",
  },
  tileContent: {
    padding: 16,
  },
  tileTitle: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "600",
    lineHeight: 19,
    minHeight: 38,
  },
  tilePrice: {
    marginTop: 8,
    color: "#D6A75C",
    fontSize: 11.5,
  },
  row: {
    flexDirection: "row",
    gap: 14,
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  rowImageContainer: {
    width: 82,
    height: 82,
    flexShrink: 0,
    overflow: "hidden",
    borderRadius: 16,
    backgroundColor: "#202328",
  },
  rowImage: {
    width: "100%",
    height: "100%",
  },
  rowContent: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 2,
  },
  rowTitleContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  rowTitle: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "600",
    lineHeight: 19,
  },
  description: {
    marginTop: 4,
    color: "rgba(255,255,255,0.45)",
    fontSize: 11.5,
    lineHeight: 17,
  },
  rowPrice: {
    marginTop: 6,
    color: "#D6A75C",
    fontSize: 11.5,
    fontWeight: "500",
  },
  pressed: {
    opacity: 0.78,
  },
});
