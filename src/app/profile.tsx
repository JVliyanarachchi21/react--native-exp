import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_PATIENT } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useAuthStore } from '@/store/useAuthStore';

export default function ProfileScreen() {
  const { logout, patient } = useAuthStore();
  const [lang, setLang] = useState<'EN' | 'SI' | 'TA'>('EN');

  const activePatient = patient || MOCK_PATIENT;

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of MediQ?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/onboarding');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="My Profile" showBack={true} />
      
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* User Card */}
        <View style={[styles.profileCard, SHADOW.card]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>NP</Text>
          </View>
          <Text style={styles.userName}>{activePatient.name}</Text>
          <Text style={styles.userPhone}>{activePatient.phone}</Text>
        </View>

        {/* Health Records Details */}
        <Text style={styles.sectionTitle}>Hospital Health Record</Text>
        <View style={[styles.card, SHADOW.card]}>
          <View style={styles.row}>
            <Text style={styles.label}>National Identity Card (NIC)</Text>
            <Text style={styles.val}>{activePatient.nic}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Blood Group</Text>
            <Text style={styles.val}>{activePatient.bloodType}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Chronic Conditions</Text>
            <Text style={styles.val}>{(activePatient.conditions || []).join(', ')}</Text>
          </View>
        </View>

        {/* Caregiver Details */}
        {activePatient.caregiver && (
          <>
            <Text style={styles.sectionTitle}>Guardian / Caregiver</Text>
            <View style={[styles.card, SHADOW.card]}>
              <View style={styles.row}>
                <Text style={styles.label}>Name</Text>
                <Text style={styles.val}>{activePatient.caregiver.name}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.row}>
                <Text style={styles.label}>Phone</Text>
                <Text style={styles.val}>{activePatient.caregiver.phone}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.row}>
                <Text style={styles.label}>Relationship</Text>
                <Text style={styles.val}>{activePatient.caregiver.relationship}</Text>
              </View>
            </View>
          </>
        )}

        {/* App Preferences */}
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={[styles.card, SHADOW.card]}>
          <View style={styles.row}>
            <Text style={styles.label}>App Language</Text>
            <View style={styles.langGrid}>
              {(['EN', 'SI', 'TA'] as const).map((l) => (
                <TouchableOpacity
                  key={l}
                  style={[styles.langChip, lang === l && styles.langChipActive]}
                  onPress={() => setLang(l)}
                >
                  <Text style={[styles.langText, lang === l && styles.langTextActive]}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity
            style={[styles.row, { paddingVertical: 4 }]}
            onPress={() => router.push('/notification/preferences')}
          >
            <Text style={styles.label}>Alert Settings</Text>
            <Text style={styles.arrowText}>Modify →</Text>
          </TouchableOpacity>
        </View>

        <PrimaryButton
          title="Log Out Account"
          onPress={handleLogout}
          variant="outline"
          style={styles.logoutBtn}
        />
        
        <Text style={styles.version}>MediQ App Version 1.0.0 (Expo CLI)</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  userPhone: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginHorizontal: 4,
    marginTop: 20,
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  label: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  val: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 4,
  },
  langGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  langChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.badge,
    backgroundColor: COLORS.appBg,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  langChipActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  langTextActive: {
    color: '#FFFFFF',
  },
  arrowText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryBlue,
  },
  logoutBtn: {
    marginTop: 32,
    borderColor: COLORS.emergencyRed,
  },
  version: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 24,
  },
});
