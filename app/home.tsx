import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/src/auth/authContext";
import * as Notifications from "expo-notifications";
import notifee, { AndroidImportance } from '@notifee/react-native';
import { registerDevice } from "@/src/services/notificationService";
import messaging from '@react-native-firebase/messaging';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const handleLogout = async () => {
    router.replace("/login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome {user?.username || "User"} 👋</Text>
      <TouchableOpacity style={styles.button} onPress={() => router.push("/settings")}>
        <Text style={styles.buttonText}>Go to Settings ⚙️</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout 🚪</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212", padding: 20, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "600", color: "#fff", marginBottom: 30 },
  button: { backgroundColor: "#1E90FF", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, marginVertical: 10, width: "80%", alignItems: "center" },
  logoutButton: { backgroundColor: "#FF4C4C" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "500" },
});
