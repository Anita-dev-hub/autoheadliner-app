
import React from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
} from "react-native";

import SectionHeading from "@/components/SectionHeading";
import { IMAGES, MATERIALS } from "@/constants/brand";

export default function MaterialsSection() {
  const materials = Array.isArray(MATERIALS) ? MATERIALS : [];

  return (
    <View style={styles.section}>
      <SectionHeading
        overline="Материали"
        title="Платове и покрития"
      />

      <View style={styles.container}>
        <ImageBackground
          source={{ uri: IMAGES.fabrics }}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel="Автомобилни платове"
        >
          <View style={styles.imageOverlay} />
        </ImageBackground>

        <View style={styles.materialsGrid}>
          {materials.map((material, index) => (
            <View
              key={material.id ?? material.name ?? index}
              style={styles.materialCard}
            >
              <Text style={styles.materialName}>
                {material.name}
              </Text>

              <Text style={styles.materialDescription}>
                {material.text}
              </Text>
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
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  image: {
    height: 144,
    width: "100%",
    justifyContent: "flex-end",
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(30,33,38,0.38)",
  },
  materialsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "rgba(255,255,255,0.06)",
    gap: 1,
  },
  materialCard: {
    width: "49.8%",
    flexGrow: 1,
    backgroundColor: "#1E2126",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  materialName: {
    color: "#E8DDCB",
    fontSize: 12.5,
    fontWeight: "600",
  },
  materialDescription: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
});
