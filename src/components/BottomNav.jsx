
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { usePathname, useRouter } from "expo-router";
import {
  Home,
  Wrench,
  Images,
  ClipboardList,
  User,
} from "lucide-react-native";

const TABS = [
  { to: "/", label: "Начало", Icon: Home },
  { to: "/services", label: "Услуги", Icon: Wrench },
  { to: "/portfolio", label: "Проекти", Icon: Images },
  { to: "/requests", label: "Заявки", Icon: ClipboardList },
  { to: "/profile", label: "Профил", Icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {TABS.map(({ to, label, Icon }) => {
          const active =
            to === "/"
              ? pathname === "/"
              : pathname === to || pathname.startsWith(`${to}/`);

          return (
            <Pressable
              key={to}
              onPress={() => router.push(/register|login/.test(pathname) ? "/" : to)}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}
              style={styles.tab}
            >
              <View
                style={[
                  styles.indicator,
                  active && styles.activeIndicator,
                ]}
              />

              <Icon
                size={21}
                color={active ? "#D6A75C" : "rgba(255,255,255,0.45)"}
                strokeWidth={active ? 1.9 : 1.6}
              />

              <Text
                style={[
                  styles.label,
                  active ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 40,
    backgroundColor: "rgba(27,30,35,0.97)",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.1)",
    elevation: 12,
  },
  tabs: {
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-around",
    paddingHorizontal: 4,
    paddingTop: 6,
    paddingBottom: 8,
  },
  tab: {
    flex: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 12,
    paddingVertical: 7,
  },
  indicator: {
    position: "absolute",
    top: -7,
    width: 32,
    height: 2,
    borderRadius: 2,
    backgroundColor: "transparent",
  },
  activeIndicator: {
    backgroundColor: "#D6A75C",
  },
  label: {
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 0.4,
  },
  activeLabel: {
    color: "#E8DCC8",
  },
  inactiveLabel: {
    color: "rgba(255,255,255,0.4)",
  },
});
