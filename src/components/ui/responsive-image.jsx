
import React, { forwardRef } from "react";
import {
  Image,
  StyleSheet,
  View,
} from "react-native";

export const ResponsiveImage = forwardRef(
  (
    {
      src,
      source,
      parsed,
      fittingType = "cover",
      focalPoint,
      quality,
      className,
      style,
      imageStyle,
      aspectRatio,
      onLoad,
      onError,
      onSourceChange,
      alt,
      ...props
    },
    ref
  ) => {
    const imageSource =
      source ??
      (typeof src === "string" && src.length > 0
        ? { uri: src }
        : null);

    const resizeMode =
      fittingType === "fit" ? "contain" : "cover";

    React.useEffect(() => {
      onSourceChange?.(imageSource);
    }, [src, source]);

    if (!imageSource) {
      return (
        <View
          style={[
            styles.container,
            aspectRatio ? { aspectRatio } : null,
            style,
          ]}
        />
      );
    }

    return (
      <View
        style={[
          styles.container,
          aspectRatio ? { aspectRatio } : null,
          style,
        ]}
      >
        <Image
          ref={ref}
          source={imageSource}
          resizeMode={resizeMode}
          onLoad={onLoad}
          onError={onError}
          accessibilityLabel={alt}
          style={[styles.image, imageStyle]}
          {...props}
        />
      </View>
    );
  }
);

ResponsiveImage.displayName = "ResponsiveImage";

const styles = StyleSheet.create({
  container: {
    width: "100%",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
