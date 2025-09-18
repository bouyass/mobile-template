import { useEffect } from "react";
import messaging, { AuthorizationStatus } from "@react-native-firebase/messaging";
import notifee, { AndroidImportance, AndroidStyle } from "@notifee/react-native";
import { Platform, PermissionsAndroid, Linking, Alert } from "react-native";
import * as SecureStore from "expo-secure-store";
import { registerDevice } from "@/src/services/notificationService";

const DEVICE_ID_KEY = "trackify_device_id";

export function useNotifications(userId?: string) {
  useEffect(() => {

    let unsubscribeToken: (() => void) | undefined;
    let unsubscribeMsg: (() => void) | undefined;

    const setup = async () => {
      // --- 1. Ask permissions (Android 13+) ---
      if (Platform.OS === "android" && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            "Enable Notifications",
            "You denied notifications. You can enable them later in system settings.",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Open Settings", onPress: () => Linking.openSettings() },
            ]
          );
          return;
        }
      }

      // --- 2. Ask Firebase permission (iOS mainly) ---
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        Alert.alert(
          "Enable Notifications",
          "You denied notifications. You can enable them later in system settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }

      // --- 3. Create channel (Android only) ---
      let channelId = "default";
      if (Platform.OS === "android") {
        channelId = await notifee.createChannel({
          id: "default",
          name: "Default Channel",
          importance: AndroidImportance.HIGH,
        });
      }

      // --- 4. Register token ---
      const registerToken = async (token: string) => {
        if (!userId) return;
        const result = await registerDevice({
          platform: Platform.OS,
          model: "fcm",
          token,
        });
        if (result.data?.id) {
          await SecureStore.setItemAsync(DEVICE_ID_KEY, result.data.id);
        }
      };

      const token = await messaging().getToken();
      if (token && userId) await registerToken(token);

      unsubscribeToken = messaging().onTokenRefresh(registerToken);

      unsubscribeMsg = messaging().onMessage(async (remoteMessage) => {
        await notifee.displayNotification({
          title: remoteMessage.notification?.title ?? "Trackify 🚀",
          body: remoteMessage.notification?.body ?? "System tray test",
          android: {
            channelId,
            importance: AndroidImportance.HIGH,
            style: {
              type: AndroidStyle.BIGPICTURE,
              picture: "https://i.ibb.co/sR93R1m/logo.png",
            },
          },
        });
      });
    };

    setup();

    return () => {
      unsubscribeToken?.();
      unsubscribeMsg?.();
    };
  }, [userId]);
}
