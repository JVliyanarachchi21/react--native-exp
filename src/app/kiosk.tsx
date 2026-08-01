import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';

export default function KioskScreen() {
  const [nic, setNic] = useState('');
  const [step, setStep] = useState(1);
  const [selectedDept, setSelectedDept] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedToken, setGeneratedToken] = useState('');

  const depts = [
    { name: 'Cardiology OPD', room: 'Room 3' },
    { name: 'Eye OPD', room: 'Room 7' },
    { name: 'General Medicine', room: 'Room 1' },
    { name: 'ENT OPD', room: 'Room 5' },
    { name: 'Dental OPD', room: 'Room 2' },
  ];

  const handleNext = () => {
    if (step === 1) {
      if (!nic.trim() || nic.length < 10) {
        Alert.alert('Invalid NIC', 'Please enter your Sri Lankan NIC to retrieve records.');
        return;
      }
      setStep(2);
    }
  };

  const handleGetToken = () => {
    if (!selectedDept) {
      Alert.alert('Selection Required', 'Please select the OPD clinic department.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setGeneratedToken(String(Math.floor(Math.random() * 50) + 120).padStart(3, '0'));
      setStep(3);
    }, 1200);
  };

  const handleReset = () => {
    setNic('');
    setSelectedDept('');
    setGeneratedToken('');
    setStep(1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Self-Service Kiosk" showBack={step > 1 && step < 3} onBackPress={() => setStep(step - 1)} />
      
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {step === 1 && (
          <View style={styles.content}>
            <Text style={styles.logo}>MediQ</Text>
            <Text style={styles.title}>Walk-in OPD Registration Kiosk</Text>
            <Text style={styles.subtitle}>Enter your NIC to generate a live print-out pass.</Text>

            <View style={[styles.card, SHADOW.card]}>
              <Text style={styles.label}>National Identity Card (NIC)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 199012345678 or 901234567V"
                placeholderTextColor={COLORS.textMuted}
                value={nic}
                onChangeText={(val) => setNic(val.toUpperCase())}
                maxLength={12}
              />
              <PrimaryButton
                title="Search Health Records →"
                onPress={handleNext}
                style={{ marginTop: 20 }}
              />
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.content}>
            <Text style={styles.title}>Select OPD Department</Text>
            <Text style={styles.subtitle}>Welcome back. Choose the OPD clinic you wish to consult today.</Text>

            <View style={styles.deptGrid}>
              {depts.map((d) => (
                <TouchableOpacity
                  key={d.name}
                  style={[styles.deptCard, selectedDept === d.name && styles.deptCardActive, SHADOW.card]}
                  onPress={() => setSelectedDept(d.name)}
                >
                  <Text style={styles.deptName}>{d.name}</Text>
                  <Text style={styles.deptRoom}>House Doctor · {d.room}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <PrimaryButton
              title="Print OPD Token Slip 🖨"
              onPress={handleGetToken}
              loading={loading}
              style={{ marginTop: 24 }}
            />
          </View>
        )}

        {step === 3 && (
          <View style={styles.content}>
            <View style={[styles.slipCard, SHADOW.elevated]}>
              <Text style={styles.slipHospital}>COLOMBO NATIONAL HOSPITAL</Text>
              <Text style={styles.slipTitle}>OPD WALK-IN TOKEN PASS</Text>
              <View style={styles.dashLine} />
              
              <Text style={styles.slipNumber}>#{generatedToken}</Text>
              
              <View style={styles.dashLine} />
              <View style={styles.slipDetails}>
                <Text style={styles.slipRow}>🏛 Dept: {selectedDept}</Text>
                <Text style={styles.slipRow}>👤 Patient: Sunil Perera (NIC: {nic})</Text>
                <Text style={styles.slipRow}>📅 Issued: Tuesday, 29 July 2026</Text>
              </View>
              
              <View style={styles.slipFooter}>
                <Text style={styles.slipFooterText}>Please hold onto this printed slip.</Text>
                <Text style={styles.slipFooterText}>We will announce your token shortly.</Text>
              </View>
            </View>

            <PrimaryButton
              title="Done — Return to Start"
              onPress={handleReset}
              style={{ marginTop: 24 }}
            />
          </View>
        )}

        <TouchableOpacity style={styles.exitLink} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.exitText}>Exit Kiosk Mode</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  container: {
    padding: 24,
    justifyContent: 'center',
    flexGrow: 1,
  },
  content: {
    gap: 12,
    alignItems: 'center',
    width: '100%',
  },
  logo: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.primaryBlue,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 20,
    width: '100%',
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
    borderRadius: RADIUS.button,
    paddingHorizontal: 12,
    fontSize: 16,
    color: COLORS.textDark,
  },
  deptGrid: {
    width: '100%',
    gap: 10,
  },
  deptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 2.5,
    borderColor: 'transparent',
  },
  deptCardActive: {
    borderColor: COLORS.primaryBlue,
  },
  deptName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  deptRoom: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  slipCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  slipHospital: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  slipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 4,
  },
  dashLine: {
    width: '100%',
    borderStyle: 'dashed',
    borderWidth: 0.8,
    borderColor: COLORS.divider,
    marginVertical: 16,
  },
  slipNumber: {
    fontSize: 48,
    fontWeight: '800',
    color: COLORS.textDark,
    letterSpacing: 2,
  },
  slipDetails: {
    width: '100%',
    gap: 6,
  },
  slipRow: {
    fontSize: 13,
    color: COLORS.textDark,
    fontWeight: '600',
  },
  slipFooter: {
    marginTop: 20,
    alignItems: 'center',
    gap: 2,
  },
  slipFooterText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  exitLink: {
    alignItems: 'center',
    marginTop: 24,
  },
  exitText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
});
