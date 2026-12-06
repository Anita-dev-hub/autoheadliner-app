
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ChevronRight,
  ClipboardList,
  LogOut,
  Pencil,
  ShieldCheck,
} from "lucide-react-native";

import { supabase } from "@/lib/supabase";
import PageHeader from "@/components/PageHeader";
import CustomButton from "@/components/CustomButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import { getMyStats } from "@/services/services";
import { useAuth } from "@/lib/AuthContext";

const COLORS = {
  background: "#0D0F12",
  card: "#171A1F",
  border: "rgba(255,255,255,0.07)",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.4)",
  gold: "#D6A75C",
};

function initials(name) {
  return (name || "AR")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function ProfileMenuItem({ icon: Icon, label, onPress, isLast = false }) {
  return (
    <>
      <Pressable
        onPress={onPress}
        style={styles.menuItem}
        accessibilityRole="button"
      >
        <View style={styles.menuLabel}>
          <Icon size={17} color={COLORS.gold} />
          <Text style={styles.menuText}>{label}</Text>
        </View>
        <ChevronRight size={17} color="rgba(255,255,255,0.25)" />
      </Pressable>
      {!isLast ? <View style={styles.divider} /> : null}
    </>
  );
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState({ total: 0, completed: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  const isAdmin = user?.role === "admin";

  const loadStats = useCallback(async () => {
    if (!user?.id) {
      setStats({ total: 0, completed: 0 });
      setStatsLoading(false);
      return;
    }

    setStatsLoading(true);

    try {
      const result = await getMyStats(user.id);

      setStats({
        total: Number(result?.total || 0),
        completed: Number(result?.completed || 0),
      });
    } catch (error) {
      console.warn("Profile statistics could not be loaded:", error);
      setStats({ total: 0, completed: 0 });
    } finally {
      setStatsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleLogout = async () => {
    if (busy) return;

    setBusy(true);

    try {
      await logout();
      setConfirmOpen(false);
      router.replace("/login");
    } catch (error) {
      console.warn("Logout failed:", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Профил"
        subtitle="Лични данни и активност"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              {user?.avatar_url ? (
                <Image
                  source={{ uri: user.avatar_url }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                  accessibilityLabel={user?.full_name || "Профилна снимка"}
                />
              ) : (
                <Text style={styles.initials}>
                  {initials(user?.full_name)}
                </Text>
              )}
            </View>

            <View style={styles.userInfo}>
              <Text style={styles.userName} numberOfLines={2}>
                {user?.full_name || "Клиент AutoRoof"}
              </Text>

              <Text style={styles.email} numberOfLines={1}>
                {user?.email || ""}
              </Text>

              {isAdmin ? (
                <View style={styles.adminBadge}>
                  <ShieldCheck size={12} color={COLORS.gold} />
                  <Text style={styles.adminBadgeText}>
                    Администратор
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              {statsLoading ? (
                <ActivityIndicator color={COLORS.gold} />
              ) : (
                <Text style={styles.statNumber}>{stats.total}</Text>
              )}
              <Text style={styles.statLabel}>Заявки</Text>
            </View>

            <View style={styles.statCard}>
              {statsLoading ? (
                <ActivityIndicator color={COLORS.gold} />
              ) : (
                <Text style={styles.completedNumber}>
                  {stats.completed}
                </Text>
              )}
              <Text style={styles.statLabel}>Завършени</Text>
            </View>
          </View>
        </View>

        <View style={styles.phoneCard}>
          <Text style={styles.sectionLabel}>Телефон</Text>
          <Text style={styles.phoneValue}>
            {user?.phone || "Не е въведен"}
          </Text>
        </View>

        <View style={styles.menuCard}>
          <ProfileMenuItem
            icon={ClipboardList}
            label="Моите заявки"
            onPress={() => router.push("/requests")}
          />

          <ProfileMenuItem
            icon={Pencil}
            label="Редактирай профила"
            onPress={() => router.push("/profile/edit")}
          />

          {isAdmin ? (
            <ProfileMenuItem
              icon={ShieldCheck}
              label="Административен панел"
              onPress={() => router.push("/admin")}
              isLast
            />
          ) : null}
        </View>

        <View style={styles.logoutContainer}>
          <CustomButton
            variant="soft"
            size="lg"
            fullWidth
            icon={LogOut}
            onPress={() => setConfirmOpen(true)}
            disabled={busy}
          >
            Изход
          </CustomButton>
        </View>

        <Text style={styles.brand}>AUTOROOF</Text>
      </ScrollView>

      <ConfirmDialog
        open={confirmOpen}
        title="Изход от профила?"
        message="Ще бъдете отписани от приложението на това устройство."
        confirmLabel="Изход"
        loading={busy}
        onConfirm={handleLogout}
        onCancel={() => {
          if (!busy) setConfirmOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 48,
  },
  profileCard: {
    padding: 20,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(214,167,92,0.35)",
    backgroundColor: "#20242A",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  initials: {
    color: COLORS.gold,
    fontSize: 21,
    fontWeight: "600",
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: "600",
  },
  email: {
    marginTop: 4,
    color: COLORS.muted,
    fontSize: 11.5,
  },
  adminBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(214,167,92,0.3)",
    backgroundColor: "rgba(214,167,92,0.08)",
  },
  adminBadgeText: {
    color: COLORS.gold,
    fontSize: 9.5,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    minHeight: 76,
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  statNumber: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: "600",
  },
  completedNumber: {
    color: COLORS.gold,
    fontSize: 25,
    fontWeight: "600",
  },
  statLabel: {
    marginTop: 3,
    color: "rgba(255,255,255,0.4)",
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  phoneCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  sectionLabel: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  phoneValue: {
    marginTop: 5,
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
  },
  menuCard: {
    marginTop: 20,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  menuItem: {
    minHeight: 57,
    paddingHorizontal: 19,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
  },
  divider: {
    height: 1,
    marginHorizontal: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  logoutContainer: {
    marginTop: 24,
  },
  brand: {
    marginTop: 25,
    color: "rgba(255,255,255,0.2)",
    textAlign: "center",
    fontSize: 10,
    letterSpacing: 4,
  },
});
