import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { getTrend } from "../api/dashboard";
import { saveOffline, loadOffline, isNetworkError } from "../storage/offline";
import { colors } from "../theme";

const RANGES = [
  { key: "this", label: "This Month" },
  { key: "last", label: "Last Month" },
  { key: "year", label: "This Year" },
];

const pad = (n) => String(n).padStart(2, "0");
const money = (n) => `₹${Number(n).toFixed(2)}`;

function periodFor(range) {
  const now = new Date();
  if (range === "year") return String(now.getFullYear());
  const d =
    range === "last"
      ? new Date(now.getFullYear(), now.getMonth() - 1, 1)
      : now;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export default function AnalyticsScreen() {
  const [range, setRange] = useState("this");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (r) => {
    const period = periodFor(r);
    setLoading(true);
    setError("");
    try {
      const res = await getTrend(period);
      setData(res);
      setOffline(false);
      saveOffline(`trend-${period}`, res);
    } catch (err) {
      if (isNetworkError(err)) {
        const cached = await loadOffline(`trend-${period}`);
        setData(cached || null);
        setOffline(true);
        if (!cached) setError("No saved data for this period yet.");
      } else {
        setData(null);
        setError("Could not load analytics. Try again in a moment.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(range);
    }, [load, range])
  );

  const total = data?.total_expense ?? 0;
  const points = data?.points ?? [];
  const cats = data?.by_category ?? [];
  const top = cats[0];
  const maxVal = Math.max(...points.map((p) => p.total), 1);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Analytics</Text>

        <View style={styles.chipRow}>
          {RANGES.map((r) => (
            <TouchableOpacity
              key={r.key}
              style={[styles.chip, range === r.key && styles.chipActive]}
              onPress={() => setRange(r.key)}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.chipText, range === r.key && styles.chipTextActive]}
              >
                {r.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {offline && (
          <Text style={styles.offlineBanner}>
            You are offline. Showing your last saved data.
          </Text>
        )}

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.gold}
            style={{ marginTop: 40 }}
          />
        ) : error ? (
          <Text style={styles.hint}>{error}</Text>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Total Spent</Text>
              <Text style={styles.totalValue}>{money(total)}</Text>
            </View>

            <Text style={styles.sectionTitle}>Spending Trend</Text>
            <View style={styles.card}>
              {total === 0 ? (
                <Text style={styles.hint}>No expenses in this period.</Text>
              ) : (
                <View style={styles.barsRow}>
                  {points.map((p) => {
                    const h = p.total > 0 ? Math.max((p.total / maxVal) * 100, 3) : 0;
                    return (
                      <View key={p.label} style={styles.barCol}>
                        <View style={styles.barTrack}>
                          <View style={[styles.bar, { height: h }]} />
                        </View>
                        <Text style={styles.barLabel}>{p.label}</Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>

            {top && (
              <>
                <Text style={styles.sectionTitle}>Top Category</Text>
                <View style={styles.card}>
                  <View style={styles.catTop}>
                    <Text style={styles.catName}>{top.name}</Text>
                    <Text style={styles.catAmount}>
                      {money(top.total)} · {Math.round((top.total / total) * 100)}%
                    </Text>
                  </View>
                  <View style={styles.progressBg}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${(top.total / total) * 100}%` },
                      ]}
                    />
                  </View>
                </View>

                <Text style={styles.sectionTitle}>All Categories</Text>
                {cats.map((c) => {
                  const pct = total > 0 ? (c.total / total) * 100 : 0;
                  return (
                    <View key={c.category_id} style={styles.catRow}>
                      <View style={styles.catTop}>
                        <Text style={styles.catName}>{c.name}</Text>
                        <Text style={styles.catAmountSmall}>
                          {money(c.total)} · {Math.round(pct)}%
                        </Text>
                      </View>
                      <View style={styles.progressBg}>
                        <View style={[styles.progressFill, { width: `${pct}%` }]} />
                      </View>
                    </View>
                  );
                })}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, marginBottom: 14 },
  chipRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  chip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.antique,
  },
  chipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.text, fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: "#000000" },
  offlineBanner: {
    backgroundColor: colors.dark,
    color: colors.champagne,
    textAlign: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  hint: { color: colors.textSecondary, textAlign: "center", marginTop: 8 },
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
  cardLabel: { fontSize: 13, color: colors.textSecondary },
  totalValue: { fontSize: 30, fontWeight: "700", color: colors.gold, marginTop: 4 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 22,
    marginBottom: 8,
    color: colors.champagne,
  },
  barsRow: { flexDirection: "row", alignItems: "flex-end", gap: 4 },
  barCol: { flex: 1, alignItems: "center" },
  barTrack: { height: 100, justifyContent: "flex-end", width: "100%", alignItems: "center" },
  bar: { width: "70%", backgroundColor: colors.gold, borderRadius: 4 },
  barLabel: { fontSize: 9, color: colors.textSecondary, marginTop: 6 },
  catRow: { marginBottom: 14 },
  catTop: { flexDirection: "row", justifyContent: "space-between" },
  catName: { fontSize: 14, fontWeight: "600", color: colors.text },
  catAmount: { fontSize: 13, color: colors.champagne, fontWeight: "600" },
  catAmountSmall: { fontSize: 12, color: colors.textSecondary },
  progressBg: {
    height: 8,
    backgroundColor: colors.background,
    borderRadius: 4,
    marginTop: 8,
    overflow: "hidden",
  },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: colors.gold },
});