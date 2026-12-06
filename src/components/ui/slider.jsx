
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  PanResponder,
  StyleSheet,
  View,
} from "react-native";

function Slider({
  value,
  defaultValue = [0],
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  style,
  minimumTrackTintColor = "#D6A75C",
  maximumTrackTintColor = "#34383F",
  thumbTintColor = "#FFFFFF",
  ...props
}) {
  const initialValue = value ?? defaultValue;
  const [internalValue, setInternalValue] = useState(
    Array.isArray(initialValue) ? initialValue : [initialValue]
  );

  const currentValue = value !== undefined
    ? (Array.isArray(value) ? value : [value])
    : internalValue;

  const [trackWidth, setTrackWidth] = useState(0);
  const trackRef = useRef(null);
  const trackWidthRef = useRef(0);

  useEffect(() => {
    trackWidthRef.current = trackWidth;
  }, [trackWidth]);

  const numericValue = Number(currentValue[0] ?? min);
  const safeValue = Math.min(max, Math.max(min, numericValue));
  const percentage = max > min
    ? ((safeValue - min) / (max - min)) * 100
    : 0;

  const updateValue = (locationX, commit = false) => {
    const width = trackWidthRef.current;

    if (!width || disabled) return;

    const ratio = Math.min(1, Math.max(0, locationX / width));
    const rawValue = min + ratio * (max - min);
    const steppedValue = min + Math.round((rawValue - min) / step) * step;
    const nextValue = Math.min(max, Math.max(min, steppedValue));

    const next = [Number(nextValue.toFixed(5))];

    if (value === undefined) {
      setInternalValue(next);
    }

    onValueChange?.(next);

    if (commit) {
      onValueCommit?.(next);
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: () => !disabled,
        onPanResponderGrant: (event) => {
          updateValue(event.nativeEvent.locationX);
        },
        onPanResponderMove: (event) => {
          updateValue(event.nativeEvent.locationX);
        },
        onPanResponderRelease: (event) => {
          updateValue(event.nativeEvent.locationX, true);
        },
        onPanResponderTerminate: () => {
          onValueCommit?.(currentValue);
        },
      }),
    [disabled, min, max, step, value, currentValue, onValueChange, onValueCommit]
  );

  return (
    <View
      style={[styles.container, style]}
      accessibilityRole="adjustable"
      accessibilityValue={{
        min,
        max,
        now: safeValue,
      }}
      accessibilityState={{ disabled }}
      {...props}
    >
      <View
        ref={trackRef}
        onLayout={(event) => {
          const width = event.nativeEvent.layout.width;
          trackWidthRef.current = width;
          setTrackWidth(width);
        }}
        style={styles.touchArea}
        {...panResponder.panHandlers}
      >
        <View
          style={[
            styles.track,
            { backgroundColor: maximumTrackTintColor },
          ]}
        >
          <View
            style={[
              styles.range,
              {
                width: `${percentage}%`,
                backgroundColor: minimumTrackTintColor,
              },
            ]}
          />
        </View>

        <View
          style={[
            styles.thumb,
            {
              left: `${percentage}%`,
              backgroundColor: thumbTintColor,
              borderColor: minimumTrackTintColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    justifyContent: "center",
    paddingVertical: 8,
  },
  touchArea: {
    height: 32,
    justifyContent: "center",
  },
  track: {
    height: 6,
    width: "100%",
    borderRadius: 999,
    overflow: "hidden",
  },
  range: {
    height: "100%",
    borderRadius: 999,
  },
  thumb: {
    position: "absolute",
    top: 8,
    width: 16,
    height: 16,
    marginLeft: -8,
    borderRadius: 999,
    borderWidth: 1,
    elevation: 2,
  },
});

export { Slider };
