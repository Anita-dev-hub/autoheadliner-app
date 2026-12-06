
import React from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
} from "react-native";

import SectionHeading from "@/components/SectionHeading";
import { IMAGES, PROCESS_STEPS } from "@/constants/brand";

export default function ProcessSection() {
  const steps = Array.isArray(PROCESS_STEPS)
    ? PROCESS_STEPS
    : [];

  return (
    <View style={styles.section}>
      <SectionHeading
        overline="Процес"
        title="Как се работи"
        description="Пет ясни стъпки от демонтажа до готовия интериор."
      />

      <View style={styles.container}>
        <ImageBackground
          source={{ uri: IMAGES.hands }}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel="Работа с автомобилен плат"
        >
          <View style={styles.imageOverlay} />
        </ImageBackground>

        <View style={styles.stepsList}>
          {steps.map((step, index) => (
            <View
              key={step.id ?? step.title ?? index}
              style={[
                styles.step,
                index !== steps.length - 1 && styles.stepBorder,
              ]}
            >
              <Text style={styles.stepNumber}>
                {String(index + 1).padStart(2, "0")}
              </Text>

              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>
                  {step.title}
                </Text>

                <Text style={styles.stepDescription}>
                  {step.text}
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
    height: 160,
    width: "100%",
    justifyContent: "flex-end",
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13,15,18,0.42)",
  },
  stepsList: {
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  step: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  stepBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  stepNumber: {
    marginTop: 2,
    color: "rgba(214,167,92,0.7)",
    fontSize: 18,
    fontWeight: "300",
    minWidth: 24,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "600",
  },
  stepDescription: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
});
