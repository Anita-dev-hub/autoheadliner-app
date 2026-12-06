
import React, { useState } from "react";

import {
  Image as NativeImage,
  StyleSheet,
  View,
} from "react-native";

const FALLBACK_IMAGE_URL =
  "https://static.wixstatic.com/media/12d367_4f26ccd17f8f4e3a8958306ea08c2332~mv2.png";

const Image = React.forwardRef(
  (
    {
      src,
      source,
      fittingType = "fill",
      originWidth,
      originHeight,
      focalPointX,
      focalPointY,
      quality = 90,
      onError,
      onLoad,
      style,
      imageStyle,
      resizeMode,
      fallbackSource,
      ...props
    },
    ref
  ) => {
    const [hasError, setHasError] = useState(false);

    const imageUri =
      typeof src === "string" && src.trim()
        ? src
        : typeof source?.uri === "string"
          ? source.uri
          : null;

    const resolvedSource = hasError
      ? fallbackSource || { uri: FALLBACK_IMAGE_URL }
      : imageUri
        ? { uri: imageUri }
        : fallbackSource || { uri: FALLBACK_IMAGE_URL };

    const nativeResizeMode =
      resizeMode ||
      (fittingType === "fit" ? "contain" : "cover");

    const handleError = (event) => {
      if (!hasError) {
        setHasError(true);
      }

      onError?.(event);
    };

    const handleLoad = (event) => {
      onLoad?.(event);
    };

    const aspectRatio =
      originWidth > 0 && originHeight > 0
        ? originWidth / originHeight
        : undefined;

    return (
      <View
        style={[
          styles.container,
          aspectRatio ? { aspectRatio } : null,
          style,
        ]}
      >
        <NativeImage
          ref={ref}
          {...props}
          source={resolvedSource}
          resizeMode={nativeResizeMode}
          onError={handleError}
          onLoad={handleLoad}
          style={[
            styles.image,
            imageStyle,
          ]}
        />
      </View>
    );
  }
);

Image.displayName = "Image";

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});

export { Image };
