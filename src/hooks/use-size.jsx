
import { useCallback, useState } from "react";

/**
 * React Native replacement for the browser useSize hook.
 *
 * Returns:
 * {
 *   width: number,
 *   height: number
 * }
 *
 * Pass the returned onLayout callback to a native View.
 */

export function useSize() {
  const [size, setSize] = useState(null);

  const onLayout = useCallback((event) => {
    const { width, height } = event.nativeEvent.layout;

    setSize((previous) => {
      if (
        previous?.width === width &&
        previous?.height === height
      ) {
        return previous;
      }

      return { width, height };
    });
  }, []);

  return {
    ...((size && size) || {}),
    width: size?.width ?? 0,
    height: size?.height ?? 0,
    onLayout,
  };
}
