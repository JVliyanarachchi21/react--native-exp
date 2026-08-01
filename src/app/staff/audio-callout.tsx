import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from "react-native";
import { router } from "expo-router";

export default function StubScreen() {
  return (
    <SafeAreaView style={s.safe}>
      <TouchableOpacity onPress={() => router.back()} style={s.back}>
        <Text style={s.backText}>? Back</Text>
      </TouchableOpacity>
      <View style={s.center}>
        <Text style={s.emoji}>??</Text>
        <Text style={s.title}>Coming Soon</Text>
        <Text style={s.sub}>This screen is under construction</Text>
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe:     { flex: 1, backgroundColor: "#EEF4FB" },
  back:     { padding: 20 },
  backText: { color: "#1565C0", fontSize: 16, fontWeight: "600" },
  center:   { flex: 1, alignItems: "center", justifyContent: "center" },
  emoji:    { fontSize: 56, marginBottom: 16 },
  title:    { fontSize: 22, fontWeight: "700", color: "#0D1B2A" },
  sub:      { fontSize: 15, color: "#546E7A", marginTop: 8 },
});