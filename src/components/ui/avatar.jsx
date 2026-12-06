
import React, { useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

function Avatar({ children, style, size = 40, ...props }) {
  return (
    <View
      {...props}
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

function AvatarImage({
  source,
  src,
  style,
  onError,
  ...props
}) {
  const [hasError, setHasError] = useState(false);

  const imageSource =
    source || (src ? { uri: src } : null);

  if (!imageSource || hasError) {
    return null;
  }

  return (
    <Image
      {...props}
      source={imageSource}
      style={[styles.image, style]}
      resizeMode="cover"
      onError={(event) => {
        setHasError(true);
        onError?.(event);
      }}
    />
  );
}

function AvatarFallback({
  children,
  style,
  textStyle,
  ...props
}) {
  return (
    <View
      {...props}
      style={[styles.fallback, style]}
    >
      {typeof children === "string" ||
      typeof children === "number" ? (
        <Text style={[styles.fallbackText, textStyle]}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    position: "relative",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    backgroundColor: "#30343B",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  fallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#30343B",
    borderRadius: 999,
  },
  fallbackText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});

export { Avatar, AvatarImage, AvatarFallback };
