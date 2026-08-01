import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView,
  ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Alert
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import type { PatientProfile } from '@/types';

export default function ProfileSetupScreen() {
  const { phone, nic } = useLocalSearchParams<{ phone: string; nic: string }>();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('1990-01-01');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [bloodType, setBloodType] = useState('O+');
  const [hasCaregiver, setHasCaregiver] = useState(false);
  const [caregiverName, setCaregiverName] = useState('');
  const [caregiverPhone, setCaregiverPhone] = useState('');
  const [caregiverRelation, setCaregiverRelation] = useState('');
  
  const [loading, setLoading] = useState(false);
  const { setPatient } = useAuthStore();

  const handleComplete = async () => {
    if (!name.trim()) {
      Alert.alert('Missing Field', 'Please enter your full name.');
      return;
    }

    setLoading(true);
    try {
      const caregiverData = hasCaregiver ? {
        name: caregiverName,
        phone: caregiverPhone,
        relationship: caregiverRelation
      } : undefined;

      const currentPatient = useAuthStore.getState().patient;

      const profilePayload = {
        id: currentPatient?.id || `P_${Date.now().toString().substring(8)}`,
        name: name.trim(),
        nic: nic || currentPatient?.nic || '199X XXXX V',
        phone: phone || currentPatient?.phone || '+94 77X XXX XXX',
        dob,
        gender,
        bloodType,
        conditions: ['Hypertension'],
        preferredHospital: 'National Hospital, Colombo',
        caregiver: caregiverData,
      };

      const res = await authService.setupProfile(profilePayload);
      if (res.success && res.data) {
        setPatient(res.data);
        Alert.alert('Profile Complete 🎉', 'Your MediQ registration is complete.', [
          { text: 'Enter App', onPress: () => router.replace('/(tabs)') }
        ]);
      } else {
        Alert.alert('Error', res.error || 'Failed to complete profile.');
      }
    } catch (err) {
      Alert.alert('Error', 'An unexpected error occurred during profile setup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Complete Profile" showBack={false} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.headerTitle}>Help Us Customise Your Care</Text>
          <Text style={styles.headerSub}>Verify or complete these health record details</Text>

          <View style={[styles.card, SHADOW.card]}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Nimal Perera"
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
            />

            <Text style={[styles.label, { marginTop: 16 }]}>Date of Birth</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={COLORS.textMuted}
              value={dob}
              onChangeText={setDob}
            />

            <Text style={[styles.label, { marginTop: 16 }]}>Gender</Text>
            <View style={styles.pickerRow}>
              {(['male', 'female', 'other'] as const).map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.pickerChip, gender === g && styles.pickerChipActive]}
                  onPress={() => setGender(g)}
                >
                  <Text style={[styles.pickerText, gender === g && styles.pickerTextActive]}>
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { marginTop: 16 }]}>Blood Type</Text>
            <View style={styles.pickerRow}>
              {['A+', 'B+', 'O+', 'AB+', 'O-'].map((bt) => (
                <TouchableOpacity
                  key={bt}
                  style={[styles.bloodChip, bloodType === bt && styles.bloodChipActive]}
                  onPress={() => setBloodType(bt)}
                >
                  <Text style={[styles.pickerText, bloodType === bt && styles.pickerTextActive]}>
                    {bt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Caregiver option toggle */}
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={() => setHasCaregiver(!hasCaregiver)}
            >
              <View style={[styles.toggleOuter, hasCaregiver && styles.toggleOuterActive]}>
                <View style={[styles.toggleInner, hasCaregiver && styles.toggleInnerActive]} />
              </View>
              <Text style={styles.toggleLabel}>Add Tertiary Caregiver / Guardian</Text>
            </TouchableOpacity>

            {hasCaregiver && (
              <View style={styles.caregiverForm}>
                <Text style={styles.label}>Caregiver's Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Amali Perera"
                  placeholderTextColor={COLORS.textMuted}
                  value={caregiverName}
                  onChangeText={setCaregiverName}
                />

                <Text style={[styles.label, { marginTop: 12 }]}>Caregiver's Phone</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+94 71 123 4567"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                  value={caregiverPhone}
                  onChangeText={setCaregiverPhone}
                />

                <Text style={[styles.label, { marginTop: 12 }]}>Relationship</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Spouse, Child, Parent"
                  placeholderTextColor={COLORS.textMuted}
                  value={caregiverRelation}
                  onChangeText={setCaregiverRelation}
                />
              </View>
            )}

            <PrimaryButton
              title="Save & Complete Setup"
              onPress={handleComplete}
              loading={loading}
              style={{ marginTop: 24 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  scrollContent: {
    padding: 20,
  },
  headerTitle: {
    fontSize: FONT_SIZE.sectionHead,
    fontWeight: '800',
    color: COLORS.textDark,
    textAlign: 'center',
    marginTop: 8,
  },
  headerSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 20,
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
    borderRadius: RADIUS.button,
    paddingHorizontal: 12,
    fontSize: 15,
    color: COLORS.textDark,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  pickerChip: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.appBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.divider,
    minWidth: 80,
  },
  pickerChipActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  bloodChip: {
    width: 56,
    height: 40,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.appBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.divider,
  },
  bloodChipActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  pickerText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  pickerTextActive: {
    color: '#FFFFFF',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    gap: 12,
  },
  toggleOuter: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.divider,
    padding: 2,
  },
  toggleOuterActive: {
    backgroundColor: COLORS.primaryBlue,
  },
  toggleInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  toggleInnerActive: {
    transform: [{ translateX: 20 }],
  },
  toggleLabel: {
    fontSize: 14,
    color: COLORS.textDark,
    fontWeight: '600',
  },
  caregiverForm: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: 16,
    gap: 8,
  },
});
