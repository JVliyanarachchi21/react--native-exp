import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';

const ROLE_OPTIONS = [
  { key: 'doctor',        label: '👨‍⚕️ Doctor' },
  { key: 'nurse',         label: '💉 Nurse' },
  { key: 'receptionist',  label: '🏥 Receptionist' },
  { key: 'admin',         label: '🛠 Admin' },
];

export default function StaffLoginScreen() {
  const [role, setRole] = useState('doctor');
  const [staffId, setStaffId] = useState('DOC-2024-047');
  const [error, setError] = useState('');

  const handleLogin = () => {
    // Mock: always succeeds for demo
    router.replace('/staff/dashboard');
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroLogo}>MediQ</Text>
        <Text style={styles.heroTitle}>Staff Portal</Text>
        <Text style={styles.heroSub}>For hospital staff only</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Role Selector */}
        <View style={[styles.card, SHADOW.card]}>
          <Text style={styles.sectionLabel}>Select your role</Text>
          <View style={styles.roleGrid}>
            {ROLE_OPTIONS.map(r => (
              <TouchableOpacity
                key={r.key}
                style={[styles.roleChip, role === r.key && styles.roleChipActive]}
                onPress={() => setRole(r.key)}
              >
                <Text style={[styles.roleText, role === r.key && styles.roleTextActive]}>{r.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Login Form */}
        <View style={[styles.card, SHADOW.card]}>
          <Text style={styles.sectionLabel}>Staff ID</Text>
          <View style={styles.input}>
            <Text style={styles.inputText}>{staffId}</Text>
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Password</Text>
          <View style={styles.input}>
            <Text style={styles.inputText}>••••••••</Text>
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Department</Text>
          <View style={[styles.input, styles.inputSelect]}>
            <Text style={styles.inputText}>Cardiology OPD ▾</Text>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
            <Text style={styles.loginBtnText}>Login →</Text>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity style={styles.fingerprintBtn}>
            <Text style={styles.fingerprintText}>🔐 Use Fingerprint</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.forgotLink}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backLinkText}>← Back to patient app</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.appBg },
  hero:             { backgroundColor: COLORS.primaryBlue, paddingTop: 40, paddingBottom: 32, alignItems: 'center' },
  heroLogo:         { color: '#fff', fontSize: 32, fontWeight: '800' },
  heroTitle:        { color: '#fff', fontSize: 20, fontWeight: '700', marginTop: 4 },
  heroSub:          { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },
  scroll:           { flex: 1 },
  scrollContent:    { padding: 16, gap: 12 },
  card:             { backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16 },
  sectionLabel:     { fontSize: FONT_SIZE.caption, color: COLORS.textMuted, fontWeight: '600', marginBottom: 8 },
  roleGrid:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  roleChip:         { paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.button, backgroundColor: COLORS.appBg, borderWidth: 1.5, borderColor: COLORS.divider },
  roleChipActive:   { backgroundColor: COLORS.primaryBlue, borderColor: COLORS.primaryBlue },
  roleText:         { fontSize: FONT_SIZE.body, color: COLORS.textMuted, fontWeight: '600' },
  roleTextActive:   { color: '#fff' },
  input:            { height: 52, backgroundColor: COLORS.appBg, borderRadius: RADIUS.button, borderWidth: 1.5, borderColor: COLORS.divider, justifyContent: 'center', paddingHorizontal: 14 },
  inputSelect:      { flexDirection: 'row', justifyContent: 'space-between' },
  inputText:        { fontSize: FONT_SIZE.body, color: COLORS.textDark },
  errorText:        { color: COLORS.emergencyRed, fontSize: 13, marginTop: 8 },
  loginBtn:         { marginTop: 16, height: 52, backgroundColor: COLORS.primaryBlue, borderRadius: RADIUS.button, alignItems: 'center', justifyContent: 'center' },
  loginBtnText:     { color: '#fff', fontSize: FONT_SIZE.body, fontWeight: '700' },
  dividerRow:       { flexDirection: 'row', alignItems: 'center', marginVertical: 14, gap: 10 },
  dividerLine:      { flex: 1, height: 1, backgroundColor: COLORS.divider },
  dividerText:      { color: COLORS.textMuted, fontSize: 12 },
  fingerprintBtn:   { height: 52, borderRadius: RADIUS.button, borderWidth: 1.5, borderColor: COLORS.divider, alignItems: 'center', justifyContent: 'center' },
  fingerprintText:  { color: COLORS.primaryBlue, fontSize: FONT_SIZE.body, fontWeight: '600' },
  forgotLink:       { alignItems: 'center', marginTop: 12 },
  forgotText:       { color: COLORS.primaryBlue, fontSize: 13 },
  backLink:         { alignItems: 'center', marginTop: 8 },
  backLinkText:     { color: COLORS.textMuted, fontSize: 13 },
});
