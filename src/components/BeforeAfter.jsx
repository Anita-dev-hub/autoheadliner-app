
import React, { useRef, useState } from "react";
import {
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MoveHorizontal } from "lucide-react-native";

export default function BeforeAfter({
  before,
  after,
  alt = "Преди и след",
}) {
  const [position, setPosition] = useState(50);
  const [containerWidth, setContainerWidth] = useState(0);

  const positionRef = useRef(50);
  const widthRef = useRef(0);

  const updatePosition = (locationX) => {
    if (!widthRef.current) return;

    const nextPosition = Math.max(
      0,
      Math.min(100, (locationX / widthRef.current) * 100)
    );

    positionRef.current = nextPosition;
    setPosition(nextPosition);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => {
        updatePosition(event.nativeEvent.locationX);
      },
      onPanResponderMove: (event) => {
        updatePosition(event.nativeEvent.locationX);
      },
    })
  ).current;

  const imageSource = after || before;

  if (!before || !after) {
    return (
      <View style={styles.singleContainer}>
        {imageSource ? (
          <Image
            source={{ uri: imageSource }}
            accessibilityLabel={alt}
            style={styles.image}
            resizeMode="cover"
          />
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={styles.container}
      onLayout={(event) => {
        const width = event.nativeEvent.layout.width;
        widthRef.current = width;
        setContainerWidth(width);
      }}
      {...panResponder.panHandlers}
    >
      <Image
        source={{ uri: after }}
        accessibilityLabel={`${alt} — след`}
        style={styles.image}
        resizeMode="cover"
      />

      {containerWidth > 0 && (
        <View
          pointerEvents="none"
          style={[
            styles.beforeClip,
            {
              width: `${position}%`,
            },
          ]}
        >
          <Image
            source={{ uri: before }}
            accessibilityLabel={`${alt} — преди`}
            style={[
              styles.beforeImage,
              { width: containerWidth },
            ]}
            resizeMode="cover"
          />
        </View>
      )}

      <View
        pointerEvents="none"
        style={[
          styles.divider,
          { left: `${position}%` },
        ]}
      >
        <View style={styles.handle}>
          <MoveHorizontal size={17} color="#0D0F12" />
        </View>
      </View>

      <View pointerEvents="none" style={styles.beforeLabel}>
        <Text style={styles.labelText}>ПРЕДИ</Text>
      </View>

      <View pointerEvents="none" style={styles.afterLabel}>
        <Text style={styles.labelText}>СЛЕД</Text>
      </View>

      <Pressable
        accessibilityRole="adjustable"
        accessibilityLabel="Плъзгач преди и след"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(position),
        }}
        onAccessibilityAction={(event) => {
          const action = event.nativeEvent.actionName;

          if (action === "increment") {
            updatePosition(
              ((Math.min(100, position + 5)) / 100) *
                widthRef.current
            );
          }

          if (action === "decrement") {
            updatePosition(
              ((Math.max(0, position - 5)) / 100) *
                widthRef.current
            );
          }
        }}
        accessibilityActions={[
          { name: "increment", label: "Покажи повече от снимката след" },
          { name: "decrement", label: "Покажи повече от снимката преди" },
        ]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: 256,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "#171A1F",
  },
  singleContainer: {
    width: "100%",
    height: 224,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "#171A1F",
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  beforeClip: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    overflow: "hidden",
  },
  beforeImage: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    height: "100%",
  },
  divider: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    marginLeft: -1,
    backgroundColor: "rgba(214,167,92,0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  handle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#D6A75C",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  beforeLabel: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  afterLabel: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  labelText: {
    color: "#E8DCC8",
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: "600",
  },
});
