
import React, {
  createContext,
  useContext,
  useMemo,
} from "react";

import {
  StyleSheet,
  Text,
  View,
} from "react-native";

const ChartContext = createContext(null);

function useChart() {
  const context = useContext(ChartContext);

  if (!context) {
    throw new Error("Chart components must be used inside ChartContainer.");
  }

  return context;
}

function ChartContainer({
  id,
  config = {},
  children,
  style,
  ...props
}) {
  const contextValue = useMemo(
    () => ({ config, id }),
    [config, id]
  );

  return (
    <ChartContext.Provider value={contextValue}>
      <View
        {...props}
        style={[styles.container, style]}
      >
        {children}
      </View>
    </ChartContext.Provider>
  );
}

function ChartStyle() {
  return null;
}

// Recharts-specific primitives are intentionally not emulated.
// Native chart visuals must be implemented by the screen using them.
function ChartTooltip() {
  return null;
}

function ChartLegend() {
  return null;
}

function getPayloadConfigFromPayload(config, payload, key) {
  if (!payload || typeof payload !== "object") {
    return undefined;
  }

  const nestedPayload =
    payload.payload && typeof payload.payload === "object"
      ? payload.payload
      : undefined;

  let configKey = key;

  if (typeof payload[key] === "string") {
    configKey = payload[key];
  } else if (
    nestedPayload &&
    typeof nestedPayload[key] === "string"
  ) {
    configKey = nestedPayload[key];
  }

  return config[configKey] || config[key];
}

function ChartTooltipContent({
  active,
  payload,
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  formatter,
  color,
  nameKey,
  labelKey,
  indicator = "dot",
  style,
}) {
  const { config } = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  const firstItem = payload[0];
  const labelKeyValue =
    labelKey || firstItem.dataKey || firstItem.name || "value";

  const labelConfig = getPayloadConfigFromPayload(
    config,
    firstItem,
    labelKeyValue
  );

  const resolvedLabel =
    typeof label === "string" && !labelKey
      ? config[label]?.label || label
      : labelConfig?.label;

  const tooltipLabel = hideLabel
    ? null
    : labelFormatter
      ? labelFormatter(resolvedLabel || label, payload)
      : resolvedLabel || label;

  return (
    <View style={[styles.tooltip, style]}>
      {tooltipLabel ? (
        <Text style={styles.tooltipTitle}>
          {tooltipLabel}
        </Text>
      ) : null}

      {payload.map((item, index) => {
        const key =
          nameKey || item.name || item.dataKey || "value";

        const itemConfig = getPayloadConfigFromPayload(
          config,
          item,
          key
        );

        const indicatorColor =
          color || item.payload?.fill || item.color || "#D6A75C";

        if (formatter && item.value !== undefined && item.name) {
          return (
            <View key={`${key}-${index}`}>
              {formatter(
                item.value,
                item.name,
                item,
                index,
                item.payload
              )}
            </View>
          );
        }

        return (
          <View
            key={`${key}-${index}`}
            style={styles.tooltipRow}
          >
            {!hideIndicator ? (
              <View
                style={[
                  styles.indicator,
                  indicator === "line" && styles.lineIndicator,
                  indicator === "dashed" && styles.dashedIndicator,
                  { backgroundColor: indicatorColor },
                ]}
              />
            ) : null}

            <Text style={styles.tooltipLabel}>
              {itemConfig?.label || item.name || item.dataKey}
            </Text>

            {item.value !== undefined && item.value !== null ? (
              <Text style={styles.tooltipValue}>
                {typeof item.value === "number"
                  ? item.value.toLocaleString()
                  : String(item.value)}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function ChartLegendContent({
  payload,
  hideIcon = false,
  verticalAlign = "bottom",
  nameKey,
  style,
}) {
  const { config } = useChart();

  if (!payload?.length) {
    return null;
  }

  return (
    <View
      style={[
        styles.legend,
        verticalAlign === "top"
          ? styles.legendTop
          : styles.legendBottom,
        style,
      ]}
    >
      {payload.map((item, index) => {
        const key = nameKey || item.dataKey || "value";

        const itemConfig = getPayloadConfigFromPayload(
          config,
          item,
          key
        );

        return (
          <View
            key={`${key}-${index}`}
            style={styles.legendItem}
          >
            {!hideIcon ? (
              <View
                style={[
                  styles.legendIndicator,
                  { backgroundColor: item.color || "#D6A75C" },
                ]}
              />
            ) : null}

            <Text style={styles.legendText}>
              {itemConfig?.label || item.value || item.name || ""}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 120,
    justifyContent: "center",
  },
  tooltip: {
    minWidth: 130,
    padding: 12,
    backgroundColor: "#202329",
    borderWidth: 1,
    borderColor: "#454951",
    borderRadius: 8,
    gap: 8,
  },
  tooltipTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  tooltipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  indicator: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },
  lineIndicator: {
    width: 12,
    height: 3,
    borderRadius: 1,
  },
  dashedIndicator: {
    width: 10,
    height: 10,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#D6A75C",
  },
  tooltipLabel: {
    flex: 1,
    color: "#A1A1AA",
    fontSize: 12,
  },
  tooltipValue: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 14,
  },
  legendTop: {
    marginBottom: 12,
  },
  legendBottom: {
    marginTop: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendIndicator: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },
  legendText: {
    color: "#A1A1AA",
    fontSize: 12,
  },
});

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
};
