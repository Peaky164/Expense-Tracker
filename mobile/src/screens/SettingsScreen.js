import React, { useEffect, useState } from "react";
import { View, Text, Switch, ScrollView, Alert, StyleSheet } from "react-native";
import Constants from "expo-constants";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import {
  canUseBiometrics,
  isBiometricEnabled,
  setBiometricEnabled,
  authenticate,
} from "../storage/biometric";
import { colors } from "../theme";

export default function SettingsScreen() {
  const [available, setAvailable] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setAvailable(await canUseBiometrics());
        setEnabled(await isBiometricEnabled());
      } catch (e) {
        // Settings must still open if this check fails
      }
    })();
  }, []);

  const toggle = async (value) => {
    try {
      if (value) {
        // Ask for the fingerprint/face once, to prove it works before turning it on
        const ok = await authenticate();
        if (!ok) return;
      }
      await setBiometricEnabled(value);
      setEnabled(value);
    } catch (e) {
      Alert.alert("Could not change this setting", "Please try again.");
    }
  };

  const version = Constants.expoConfig?.version || "1.0.0";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.section}>Notifications</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Ionicons name="notifications-sharp" size={22} color={colors.gold} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Budget alerts</Text>
            <Text style={styles.sub}>
              You get a notification when a category reaches 80% and again at 100% of
              its monthly budget.
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.section}>Security</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Ionicons name="shield-sharp" size={22} color={colors.gold} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Biometric unlock</Text>
            <Text style={styles.sub}>
              {available
                ? "Use your fingerprint or face to open the app."
                : "Not available: set up a fingerprint or face on this phone first."}
            </Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={toggle}
            disabled={!available}
            trackColor={{ false: colors.dark, true: colors.antique }}
            thumbColor={enabled ? colors.gold : colors.textSecondary}
          />
        </View>
      </View>

      <Text style={styles.section}>About</Text>
      <View style={styles.aboutWrap}>
        <LinearGradient
          colors={[colors.deepGold, colors.brightGold]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.aboutCard}
        >
          <Ionicons name="information-circle" size={28} color="#000000" />
          <Text style={styles.appName}>Expense Tracker</Text>
          <Text style={styles.version}>Version {version}</Text>
        </LinearGradient>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  section: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.champagne,
    marginTop: 18,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.antique,
    borderRadius: 14,
    padding: 16,
    shadowColor: colors.gold,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  row: { flexDirection: "row", alignItems: "center" },
  rowText: { flex: 1, marginHorizontal: 14 },
  label: { color: colors.text, fontSize: 16, fontWeight: "600" },
  sub: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  aboutWrap: {
    borderRadius: 14,
    shadowColor: colors.gold,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  aboutCard: {
    alignItems: "center",
    paddingVertical: 24,
    borderRadius: 14,
  },
  appName: { color: "#000000", fontSize: 20, fontWeight: "700", marginTop: 8 },
  version: { color: "#000000", fontSize: 13, marginTop: 4, opacity: 0.8 },
});