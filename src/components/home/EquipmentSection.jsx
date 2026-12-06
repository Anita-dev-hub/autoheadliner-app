
import React from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
} from "react-native";

import SectionHeading from "@/components/SectionHeading";
import { EQUIPMENT, IMAGES } from "@/constants/brand";

export default function EquipmentSection() {
  return (
    <View style={styles.section}>
      <SectionHeading
        overline="Оборудване"
        title="С какво работим"
      />

      <View style={styles.container}>
        <ImageBackground
          source={{ uri: IMAGES.workshop }}
          style={styles.image}
          imageStyle={styles.imageRadius}
          resizeMode="cover"
          accessibilityLabel="Работилница за автомобилна тапицерия"
        >
          <View style={styles.imageOverlay} />
        </ImageBackground>

        <View style={styles.equipmentList}>
          {Array.isArray(EQUIPMENT) &&
            EQUIPMENT.map((item, index) => (
              <View
                key={item.id ?? item.name ?? index}
                style={styles.equipmentItem}
              >
                <View style={styles.bullet} />

                <View style={styles.itemContent}>
                  <Text style={styles.itemName}>
                    {item.name}
                  </Text>

                  <Text style={styles.itemDescription}>
                    {item.text}
                  </Text>
                </View>
              </View>
            ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 48,
  },
  container: {
    marginHorizontal: 20,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  image: {
    height: 176,
    width: "100%",
    justifyContent: "flex-end",
  },
  imageRadius: {
    resizeMode: "cover",
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13,15,18,0.38)",
  },
  equipmentList: {
    backgroundColor: "rgba(255,255,255,0.02)",
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  equipmentItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  bullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D6A75C",
    marginTop: 7,
    flexShrink: 0,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 12.5,
    fontWeight: "600",
  },
  itemDescription: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11.5,
    lineHeight: 18,
    marginTop: 2,
  },
});
