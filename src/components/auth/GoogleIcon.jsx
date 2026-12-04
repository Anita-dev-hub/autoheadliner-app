
import { View } from "react-native";

export function GoogleIcon({ size = 20 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            width: size * 0.5,
            height: size * 0.5,
            top: 0,
            left: size * 0.5,
            backgroundColor: "#4285F4",
          }}
        />
        <View
          style={{
            position: "absolute",
            width: size * 0.5,
            height: size * 0.5,
            top: size * 0.5,
            left: size * 0.5,
            backgroundColor: "#34A853",
          }}
        />
        <View
          style={{
            position: "absolute",
            width: size * 0.5,
            height: size * 0.5,
            top: size * 0.5,
            left: 0,
            backgroundColor: "#FBBC05",
          }}
        />
        <View
          style={{
            position: "absolute",
            width: size * 0.5,
            height: size * 0.5,
            top: 0,
            left: 0,
            backgroundColor: "#EA4335",
          }}
        />
        <View
          style={{
            position: "absolute",
            width: size * 0.58,
            height: size * 0.58,
            borderRadius: size,
            backgroundColor: "#FFFFFF",
            top: size * 0.21,
            left: size * 0.21,
          }}
        />
        <View
          style={{
            position: "absolute",
            width: size * 0.5,
            height: size * 0.18,
            backgroundColor: "#4285F4",
            top: size * 0.41,
            right: 0,
          }}
        />
      </View>
    </View>
  );
}
