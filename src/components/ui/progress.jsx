
import React from "react";
import {
  StyleSheet,
  View,
} from "react-native";

const Progress = React.forwardRef(
  (
    {
      value = 0,
      max = 100,
      style,
      trackStyle,
      indicatorStyle,
      ...props
    },
    ref
  ) => {
    const numericValue = Number(value);
    const numericMax = Number(max);

    const percentage =
      Number.isFinite(numericValue) &&
      Number.isFinite(numericMax) &&
      numericMax > 0
        ? Math.min(100, Math.max(0, (numericValue / numericMax) * 100))
        : 0;

    return (
      <View
        ref={ref}
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: percentage,
        }}
        style={[styles.track, style, trackStyle]}
        {...props}
      >
        <View
          style={[
            styles.indicator,
            { width: `${percentage}%` },
            indicatorStyle,
          ]}
        />
      </View>
    );
  }
);

Progress.displayName = "Progress";

const styles = StyleSheet.create({
  track: {
    width: "100%",
    height: 8,
    overflow: "hidden",
    borderRadius: 999,
    backgroundColor: "rgba(214,167,92,0.2)",
  },
  indicator: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#D6A75C",
  },
});

export { Progress };
