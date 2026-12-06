
import React, { useEffect, useState } from "react";

export function useResponsiveImage(
  {
    parsed,
    fittingType = "cover",
    focalPoint,
    quality,
    className,
    onLoad,
    onSourceChange,
  } = {},
  parentRef
) {
  const [loaded, setLoaded] = useState(false);

  const sourceUri =
    typeof parsed === "string"
      ? parsed
      : parsed?.baseUrl ?? parsed?.uri ?? null;

  useEffect(() => {
    setLoaded(false);
  }, [sourceUri]);

  useEffect(() => {
    if (sourceUri) {
      onSourceChange?.(sourceUri, className);
    }
  }, [sourceUri, className, onSourceChange]);

  const handleLoad = (event) => {
    setLoaded(true);
    onLoad?.(event);
  };

  return {
    wrapperRef: null,
    imgRef: parentRef ?? null,
    loaded,
    options: sourceUri
      ? {
          uri: sourceUri,
          resizeMode: fittingType === "fit" ? "contain" : "cover",
          focalPoint,
          quality,
        }
      : null,
    handleLoad,
  };
}
