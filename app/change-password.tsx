import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/src/theme/themeProvider";
import { useAuth } from "@/src/auth/authContext";
import AppHeader from "@/components/trackifyComponents/AppHeader";
import { useTranslation } from "react-i18next";
import { notify } from "@/src/validation/ui/notifier";
import { FormProvider } from "react-hook-form";
import { useAppForm } from "@/src/validation/form";
import { changePasswordSchema } from "@/src/validation/schemas/changePasswordSchema";
import { useFormContext, Controller } from "react-hook-form";
import { LIMITS } from "@/src/constants/registrationValidationConstraints";
import { useAuthService } from "@/src/services/authService";

export default function ChangePasswordScreen() {
  const { currentTheme } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation();
  const form = useAppForm(changePasswordSchema);
  const authService = useAuthService();


  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);


  const handleSave = form.handleSubmit(
    async (values) => {
      try {

          await authService.updatePassword(values.currentPassword, values.newPassword);

          notify({
            type: "success",
            title: t("changePassword.successTitle", "Error logging out"),
            message: t("changePassword.successDesc", "Error logging out"),
            duration: 2000
          });

          router.back();
          return 
        
      } catch (err: any) {
        const code = err?.message?.toString()
        console.log(code)
        let message = t("changePassword.errors.unknown");
        if (code === "4003") message = t("changePassword.errors.currentInvalid");

        notify({
          type: "error",
          title: t("changePassword.title"),
          message,
          duration: 2600,
          position: "top",
        });
      }
    },
    async() => {
      notify({
        type: "error",
        title: t("changePassword.title"),
        message: t("changePassword.errors.emptyFields"),
        duration: 2600,
        position: "top",
      });
    });

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: currentTheme?.innerBackgroundColor ?? "#ffffffff" },
      ]}
    >
      <AppHeader
        title={`${t("settingsPage.greeting", "Salut,")} ${
          user?.username ?? "user"
        }!`}
        subtitle={t("changePassword.subtitle")}
        userInitial={user?.username?.[0] ?? "U"}
        showBell={false}
      />

      <FormProvider {...form}>
        <View style={{ padding: 18, paddingBottom: insets.bottom + 28 }}>
          <View style={[styles.card, styles.shadowSoft]}>
            <Field
              name="currentPassword"
              label={t("changePassword.current")}
              secureTextEntry={!showCurrent}
              rightIcon={showCurrent ? "eye-off-outline" : "eye-outline"}
              onPressRight={() => setShowCurrent((v) => !v)}
            />
            <Separator />
            <Field
              name="newPassword"
              label={t("changePassword.new")}
              secureTextEntry={!showNew}
              rightIcon={showNew ? "eye-off-outline" : "eye-outline"}
              onPressRight={() => setShowNew((v) => !v)}
              helper={t("changePassword.hint", { min: LIMITS.password.minLength })}
            />
            <Separator />
            <Field
              name="confirmNew"
              label={t("changePassword.confirm")}
              secureTextEntry={!showConfirm}
              rightIcon={showConfirm ? "eye-off-outline" : "eye-outline"}
              onPressRight={() => setShowConfirm((v) => !v)}
            />
          </View>

          <TouchableOpacity
            style={[styles.cta, form.formState.isSubmitting && { opacity: 0.7 }]}
            disabled={form.formState.isSubmitting}
            onPress={handleSave}
          >
            {form.formState.isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.ctaText}>{t("changePassword.save")}</Text>
            )}
          </TouchableOpacity>
        </View>
      </FormProvider>
    </View>
  );
}


function Field({
  name,
  label,
  secureTextEntry,
  rightIcon,
  onPressRight,
  helper,
}: {
  name: string;
  label: string;
  secureTextEntry?: boolean;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onPressRight?: () => void;
  helper?: string;
}) {
  const { control, formState } = useFormContext();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { value, onChange } }) => (
          <View
            style={[
              styles.inputWrap,
              error ? { borderColor: "#FCA5A5" } : undefined,
            ]}
          >
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder="••••••••"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={secureTextEntry}
              style={styles.input}
            />
            {rightIcon && (
              <TouchableOpacity
                onPress={onPressRight}
                style={styles.rightIcon}
              >
                <Ionicons name={rightIcon} size={18} color="#6B7280" />
              </TouchableOpacity>
            )}
          </View>
        )}
      />
      {!!helper && <Text style={styles.helper}>{helper}</Text>}
    </View>
  );
}

const Separator = () => <View style={styles.sep} />;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.06)",
    gap: 12,
  },
  shadowSoft: {
    shadowColor: "#111827",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  label: { color: "#111827", fontWeight: "700", fontSize: 14 },
  inputWrap: {
    borderWidth: 1,
    borderColor: "rgba(17, 24, 39, 0.06)",
    borderRadius: 14,
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  input: { flex: 1, color: "#111827", fontSize: 16 },
  rightIcon: { paddingHorizontal: 6, paddingVertical: 4 },
  helper: { color: "#6B7280", fontSize: 12 },
  sep: { height: 1, backgroundColor: "rgba(17, 24, 39, 0.06)" },
  cta: {
    marginTop: 16,
    backgroundColor: "#6D28D9",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },
  ctaText: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
