import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "@/src/auth/authContext";
import { useTheme } from "@/src/theme/themeProvider";
import { useTranslation } from "react-i18next";
import { api, setAccessToken } from "@/src/auth/auth.client";
import { getRefreshToken, clearRefreshToken } from "@/src/auth/auth.storage";
import { useAuthService } from "@/src/services/authService";
import { notify } from "@/src/validation/ui/notifier";
import AppHeader from "@/components/trackifyComponents/AppHeader";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { user, setState, accessToken } = useAuth();
  const { currentTheme } = useTheme();
  const { logout, deleteAccount } = useAuthService();

  const [logoutBusy, setLogoutBusy] = useState(false);
  const [deleteAccountBusy, setDeleteAccountBusy] = useState(false);

  const currentLangLabel = useMemo(
    () => ({ en: "English", fr: "Français" }[(i18n.language as "en"|"fr") || "en"]),
    [i18n.language]
  );

  const handleLogout = async () => {
    try {
      setLogoutBusy(true);
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        try {
          await logout(refreshToken)
        } catch {
          notify({
            type: "error",
            message: t("settings.logoutError", "Error logging out"),
            duration: 2000
          });
        }
      }
    } finally {
      setLogoutBusy(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      t("settingsPage.deleteTitle", "Delete account"),
      t("settingsPage.deleteConfirmMessage", "This action is permanent. Do you really want to delete your account?"),
      [
        { text: t("common.cancel", "Cancel"), style: "cancel" },
        {
          text: t("common.delete", "Delete"),
          style: "destructive",
          onPress: async () => {
            try {
              setDeleteAccountBusy(true);
              await deleteAccount()
              await clearRefreshToken();
              setAccessToken("");
              setState({
                accessToken: null,
                isBootstrapping: false,
                user: null,
                loading: false,
                sessionId: null,
                provider: 'None'
              })
              router.replace("/register");
            } catch(err) {
              console.log(err)
            } 
            finally {
              setDeleteAccountBusy(false);
            }
          }
        }
      ]
    );
  };

  const changeLanguage = async (lng: "en" | "fr" | "es") => {
    await i18n.changeLanguage(lng);
  };

  return (
    <View style={[styles.screen, { backgroundColor: currentTheme?.innerBackgroundColor ?? "#9e9eb5ffff" }]}>
      <AppHeader
        title={`${t("settingsPage.greeting", "Salut,")} ${user?.username ?? "user"}!`}
        subtitle={t("settingsPage.subtitle", "Personnalisez votre expérience Trackify")}
        userInitial={user?.username?.[0] ?? "U"}
        showBell
        bellDot
        onPressBell={() => router.push("/")} 
      ></AppHeader>

      {/* Content */}
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 28 }}>
        {/* Account actions */}
        <View style={[styles.card, styles.shadowSoft]}>
          {user?.provider === "local" && (
            <Row
              icon="key-outline"
              title={t("settingsPage.changePassword", "Change password")}
              onPress={() => router.push("/change-password")}
            />
          )}
          <Separator />
          <Row
            icon="language-outline"
            title={t("settingsPage.language", "Language")}
            subtitle={currentLangLabel}
            trailing={
              <View style={styles.langChips}>
                <LangChip text="EN" active={i18n.language.startsWith("en")} onPress={() => changeLanguage("en")} />
                <LangChip text="FR" active={i18n.language.startsWith("fr")} onPress={() => changeLanguage("fr")} />
              </View>
            }
          />
          <Separator />
          <Row
            icon="log-out-outline"
            title={t("settingsPage.logout", "Logout")}
            destructive
            onPress={handleLogout}
            trailing={logoutBusy ? <ActivityIndicator /> : undefined}
          />
          <Separator />
          <Row
            icon="trash-outline"
            title={t("settingsPage.deleteAccount", "Delete account")}
            destructive
            onPress={handleDelete}
            trailing={deleteAccountBusy ? <ActivityIndicator /> : undefined}
          />
        </View>
      </ScrollView>
    </View>
  );
}

/* --- small components --- */

function Row({
  icon, title, subtitle, trailing, destructive, onPress
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  destructive?: boolean;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.row} activeOpacity={0.75} onPress={onPress}>
      <View style={styles.rowLeft}>
        <View style={styles.rowIcon}><Ionicons name={icon} size={20} color={destructive ? "#EF4444" : "#6D28D9"} /></View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.rowTitle, destructive && { color: "#EF4444" }]}>{title}</Text>
          {!!subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {trailing ?? <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />}
    </TouchableOpacity>
  );
}

const Separator = () => <View style={styles.sep} />;

function LangChip({ text, active, onPress }: { text: string; active?: boolean; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.langChip, { backgroundColor: active ? "rgba(109,40,217,0.1)" : "transparent" }]}>
      <Text style={{ color: active ? "#6D28D9" : "#6B7280", fontWeight: "700" }}>{text}</Text>
    </TouchableOpacity>
  );
}

/* --- styles --- */

const CARD_BG = "#FFFFFF";
const SOFT_BORDER = "rgba(17, 24, 39, 0.06)";

const styles = StyleSheet.create({
  screen: { flex: 1 },

  header: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTopRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14,
  },
  userBadge: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center",
  },
  userInitial: { color: "#fff", fontWeight: "800" },
  bellWrap: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", position: "relative",
  },
  bellDot: { position: "absolute", top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: "#EF4444" },
  hello: { color: "#fff", fontSize: 24, fontWeight: "800" },
  subtitle: { color: "rgba(255,255,255,0.9)", marginTop: 4 },

  card: {
    backgroundColor: CARD_BG, borderRadius: 18, padding: 8, borderWidth: 1, borderColor: SOFT_BORDER,
  },
  shadowSoft: {
    shadowColor: "#111827", shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },

  row: {
    paddingVertical: 14, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  rowIcon: {
    width: 36, height: 36, borderRadius: 12, backgroundColor: "rgba(109,40,217,0.12)", alignItems: "center", justifyContent: "center",
  },
  rowTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  rowSubtitle: { fontSize: 12, color: "#6B7280", marginTop: 2 },

  sep: { height: 1, backgroundColor: SOFT_BORDER, marginHorizontal: 10 },

  langChips: { flexDirection: "row", gap: 8 },
  langChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: "rgba(109,40,217,0.2)" },
});
