
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const Table = ({ children, style, ...props }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator
    style={style}
    {...props}
  >
    <View style={styles.table}>
      {children}
    </View>
  </ScrollView>
);

const TableHeader = ({ children, style, ...props }) => (
  <View style={[styles.header, style]} {...props}>
    {children}
  </View>
);

const TableBody = ({ children, style, ...props }) => (
  <View style={style} {...props}>
    {children}
  </View>
);

const TableFooter = ({ children, style, ...props }) => (
  <View style={[styles.footer, style]} {...props}>
    {children}
  </View>
);

const TableRow = ({
  children,
  style,
  selected = false,
  ...props
}) => (
  <View
    style={[
      styles.row,
      selected && styles.selectedRow,
      style,
    ]}
    {...props}
  >
    {children}
  </View>
);

const TableHead = ({
  children,
  style,
  ...props
}) => (
  <View style={[styles.cell, styles.headCell, style]} {...props}>
    {typeof children === "string" || typeof children === "number" ? (
      <Text style={styles.headText}>{children}</Text>
    ) : (
      children
    )}
  </View>
);

const TableCell = ({
  children,
  style,
  textStyle,
  ...props
}) => (
  <View style={[styles.cell, style]} {...props}>
    {typeof children === "string" || typeof children === "number" ? (
      <Text style={[styles.cellText, textStyle]}>{children}</Text>
    ) : (
      children
    )}
  </View>
);

const TableCaption = ({
  children,
  style,
  ...props
}) => (
  <Text style={[styles.caption, style]} {...props}>
    {children}
  </Text>
);

const styles = StyleSheet.create({
  table: {
    minWidth: "100%",
    alignSelf: "flex-start",
  },
  header: {
    backgroundColor: "#171A1F",
  },
  footer: {
    backgroundColor: "#20242A",
    borderTopWidth: 1,
    borderTopColor: "#34383F",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#34383F",
    minHeight: 44,
  },
  selectedRow: {
    backgroundColor: "#30343B",
  },
  cell: {
    minWidth: 90,
    flexShrink: 0,
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  headCell: {
    minHeight: 40,
  },
  headText: {
    color: "#A1A1AA",
    fontSize: 12,
    fontWeight: "600",
  },
  cellText: {
    color: "#E5E7EB",
    fontSize: 13,
  },
  caption: {
    color: "#A1A1AA",
    fontSize: 12,
    marginTop: 12,
  },
});

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
