
import React, { createContext, useContext } from "react";
import {
  StyleSheet,
  View,
} from "react-native";
import { GripVertical } from "lucide-react-native";

const ResizableContext = createContext({
  direction: "horizontal",
});

function ResizablePanelGroup({
  children,
  direction = "horizontal",
  style,
  ...props
}) {
  const isVertical = direction === "vertical";

  return (
    <ResizableContext.Provider value={{ direction }}>
      <View
        style={[
          styles.group,
          isVertical ? styles.vertical : styles.horizontal,
          style,
        ]}
        {...props}
      >
        {children}
      </View>
    </ResizableContext.Provider>
  );
}

function ResizablePanel({
  children,
  style,
  defaultSize,
  minSize,
  maxSize,
  collapsible,
  collapsedSize,
  ...props
}) {
  const { direction } = useContext(ResizableContext);
  const isVertical = direction === "vertical";

  const sizeStyle =
    defaultSize !== undefined
      ? isVertical
        ? { height: `${defaultSize}%` }
        : { flexBasis: `${defaultSize}%` }
      : { flex: 1 };

  return (
    <View
      style={[
        sizeStyle,
        isVertical ? styles.panelVertical : styles.panelHorizontal,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

function ResizableHandle({
  withHandle = false,
  style,
  disabled = true,
  hitSlop = 8,
  ...props
}) {
  const { direction } = useContext(ResizableContext);
  const isVertical = direction === "vertical";

  return (
    <View
      accessibilityRole="none"
      style={[
        styles.handle,
        isVertical ? styles.handleVertical : styles.handleHorizontal,
        style,
      ]}
      {...props}
    >
      {withHandle && (
        <View style={styles.handleGrip}>
          <GripVertical
            size={14}
            color="#9CA3AF"
            style={isVertical ? styles.rotated : undefined}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    width: "100%",
    height: "100%",
    overflow: "hidden",
  },
  horizontal: {
    flexDirection: "row",
  },
  vertical: {
    flexDirection: "column",
  },
  panelHorizontal: {
    minWidth: 0,
  },
  panelVertical: {
    minHeight: 0,
  },
  handle: {
    backgroundColor: "#34383F",
    alignItems: "center",
    justifyContent: "center",
  },
  handleHorizontal: {
    width: 1,
  },
  handleVertical: {
    height: 1,
    width: "100%",
  },
  handleGrip: {
    width: 24,
    height: 24,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#454A52",
    backgroundColor: "#242830",
    alignItems: "center",
    justifyContent: "center",
  },
  rotated: {
    transform: [{ rotate: "90deg" }],
  },
});

export {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
};
