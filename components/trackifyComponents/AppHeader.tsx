import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/src/theme/themeProvider";
import { Link, router } from "expo-router";

type Props = {

  title: string;

  subtitle?: string;

  userInitial?: string;

  showBell?: boolean;

  bellDot?: boolean;

  onPressBell?: () => void;

  children?: React.ReactNode;
};

export default function AppHeader({
  title,
  subtitle,
  userInitial = "U",
  showBell = true,
  bellDot = true,
  onPressBell,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  const { currentTheme } = useTheme();

  return (
    <LinearGradient
      colors={currentTheme?.gradient ?? ["#6D28D9", "#2563EB"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.header, { paddingTop: insets.top + 18 }]}
    >
      <View style={styles.headerTopRow}>
        <Link href="/" style={{ marginLeft: 4 }}>
            <View style={styles.userBadge}>
            <Text style={styles.userInitial}>{(userInitial || "U").toUpperCase()}</Text>
            </View>
        </Link>

        {showBell ? (
          <TouchableOpacity activeOpacity={0.8} style={styles.bellWrap} onPress={onPressBell}>
            <Ionicons name="notifications-outline" size={22} color="#fff" />
            {bellDot && <View style={styles.bellDot} />}
          </TouchableOpacity>
        ) : (
          <View style={{ width: 36, height: 36 }} />
        )}
      </View>

      {!!title && <Text style={styles.title}>{title}</Text>}
      {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      {/* Optional extra content (e.g., stat cards row) */}
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  userBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  userInitial: { color: "#fff", fontWeight: "800" },
  bellWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bellDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },
  title: { color: "#fff", fontSize: 24, fontWeight: "800" },
  subtitle: { color: "rgba(255,255,255,0.9)", marginTop: 4 },
});
