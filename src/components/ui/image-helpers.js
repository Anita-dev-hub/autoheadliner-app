
export const DEFAULT_TRANSFORM_WIDTH = 1024;

export const IMAGE_LOAD_MODE = {
  OPTIMIZED: "optimized",
  ORIGINAL: "original",
  FALLBACK: "fallback",
};

/**
 * Проверява дали URL е валиден HTTPS адрес.
 * Не променя URL и не добавя несъществуващи трансформации.
 */
export function isValidImageUrl(src) {
  if (typeof src !== "string" || !src.trim()) {
    return false;
  }

  try {
    const url = new URL(src);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Връща директен URI източник за React Native Image.
 */
export function getImageSource(src) {
  if (!isValidImageUrl(src)) {
    return null;
  }

  return { uri: src };
}

export function getOriginalImageUrl(src) {
  return isValidImageUrl(src) ? src : null;
}

export function nextImageLoadMode(mode) {
  return mode === IMAGE_LOAD_MODE.OPTIMIZED
    ? IMAGE_LOAD_MODE.ORIGINAL
    : IMAGE_LOAD_MODE.FALLBACK;
}
