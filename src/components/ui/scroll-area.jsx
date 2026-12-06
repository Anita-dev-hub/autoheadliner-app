
import React, { forwardRef } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

const ScrollArea = forwardRef(
  (
    {
      children,
      style,
      contentContainerStyle,
      horizontal = false,
      showsHorizontalScrollIndicator = false,
      showsVerticalScrollIndicator = false,
      ...props
    },
    ref
  ) => {
    return (
      <View style={[styles.container, style]}>
        <ScrollView
          ref={ref}
          horizontal={horizontal}
          showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
          showsVerticalScrollIndicator={showsVerticalScrollIndicator}
          contentContainerStyle={contentContainerStyle}
          nestedScrollEnabled
          {...props}
        >
          {children}
        </ScrollView>
      </View>
    );
  }
);

ScrollArea.displayName = "ScrollArea";

const ScrollBar = ({
  orientation = "vertical",
  style,
}) => {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.scrollBar,
        orientation === "horizontal"
          ? styles.horizontalBar
          : styles.verticalBar,
        style,
      ]}
    />
  );
};

ScrollBar.displayName = "ScrollBar";

const styles = StyleSheet.create({
  container: {
    position: "relative",
    overflow: "hidden",
  },
  scrollBar: {
    position: "absolute",
    backgroundColor: "#737983",
    borderRadius: 999,
    opacity: 0.6,
  },
  verticalBar: {
    right: 2,
    top: 4,
    bottom: 4,
    width: 3,
  },
  horizontalBar: {
    left: 4,
    right: 4,
    bottom: 2,
    height: 3,
  },
});

export { ScrollArea, ScrollBar };
