import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Alert, Platform
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';

const BODY_AREAS = [
  { key: 'Cardiology', label: 'Chest / Heart', emoji: '❤️', defaultText: 'Mild tightness under chest and palpitations after light exertion.' },
  { key: 'Eye', label: 'Eye / Vision', emoji: '👁', defaultText: 'Blurry vision and dryness in the left eye for 2 days.' },
  { key: 'General', label: 'Fever / Cough', emoji: '🤒', defaultText: 'High fever (101F) and mild cough since yesterday.' },
  { key: 'ENT', label: 'Ear, Nose, Throat', emoji: '👂', defaultText: 'Sore throat and difficulty swallowing.' },
  { key: 'Dental', label: 'Dental / Teeth', emoji: '🦷', defaultText: 'Toothache in the lower right molar.' },
  { key: 'Skin', label: 'Skin / Rashes', emoji: '🩺', defaultText: 'Itchy red rash appearing on the inner forearm.' },
  { key: 'Neurology', label: 'Headaches', emoji: '🧠', defaultText: 'Migraine headache lasting over 12 hours.' },
  { key: 'Orthopedic', label: 'Bones / Joints', emoji: '🦴', defaultText: 'Mild joint pain and stiffness in left knee.' },
  { key: 'Urology', label: 'Urine / Kidney', emoji: '💧', defaultText: 'Burning sensation during urination.' },
];

export default function SymptomCheckerScreen() {
  const [step, setStep] = useState(1);
  
  // Form State
  const [bookingFor, setBookingFor] = useState<'myself' | 'other'>('myself');
  const [otherName, setOtherName] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<'not-urgent' | 'today' | 'emergency'>('today');

  const showAlert = (title: string, message: string, buttons?: any) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${message}`);
      if (buttons && buttons.length > 1 && buttons[1].onPress) {
        buttons[1].onPress();
      } else if (buttons && buttons[0].onPress) {
        buttons[0].onPress();
      }
    } else {
      Alert.alert(title, message, buttons);
    }
  };

  const handleSelectArea = (item: typeof BODY_AREAS[0]) => {
    setSelectedArea(item.key);
    // Auto-fill description helper to speed up user testing!
    setDescription(item.defaultText);
  };

  const handleNext = () => {
    if (step === 1) {
      if (bookingFor === 'other' && !otherName.trim()) {
        showAlert('Missing Info', 'Please enter the patient\'s name.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!selectedArea) {
        showAlert('Selection Required', 'Please select the primary symptom area.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!description.trim()) {
        showAlert('Input Required', 'Please describe your symptoms briefly.');
        return;
      }
      if (urgency === 'emergency') {
        showAlert(
          'Emergency SOS',
          'For life-threatening situations, use our emergency SOS response system immediately.',
          [
            { text: 'Cancel', onPress: () => {} },
            { text: 'Use SOS', onPress: () => router.push('/sos'), style: 'destructive' },
            { text: 'Continue Booking', onPress: () => navigateToSelect() }
          ]
        );
      } else {
        navigateToSelect();
      }
    }
  };

  const navigateToSelect = () => {
    router.push({
      pathname: '/booking/select',
      params: {
        bookingFor,
        otherName,
        symptomArea: selectedArea,
        description,
        urgency,
      }
    });
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Symptom Checker" showBack={true} onBackPress={handleBack} />
      
      {/* Progress Bar */}
      <View style={styles.progressRow}>
        {[1, 2, 3].map((s) => (
          <View key={s} style={styles.progressSegment}>
            <View style={[styles.progressIndicator, step >= s && styles.progressActive]} />
            <Text style={[styles.progressLabel, step >= s && styles.progressLabelActive]}>
              {s === 1 ? 'Patient' : s === 2 ? 'Symptom' : 'Details'}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Who is this booking for?</Text>
            
            <TouchableOpacity
              style={[styles.optionCard, bookingFor === 'myself' && styles.optionCardActive]}
              onPress={() => setBookingFor('myself')}
            >
              <Text style={styles.optionTitle}>👤 Myself</Text>
              <Text style={styles.optionSub}>Book OPD slot for Nimal Perera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.optionCard, bookingFor === 'other' && styles.optionCardActive]}
              onPress={() => setBookingFor('other')}
            >
              <Text style={styles.optionTitle}>👥 Someone Else / Caregiver Patient</Text>
              <Text style={styles.optionSub}>Book on behalf of a family member or dependent</Text>
            </TouchableOpacity>

            {bookingFor === 'other' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Patient's Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Sunil Perera"
                  placeholderTextColor={COLORS.textMuted}
                  value={otherName}
                  onChangeText={setOtherName}
                />
              </View>
            )}
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Select the primary symptom area</Text>
            <Text style={styles.stepSub}>This helps us direct you to the correct OPD clinic</Text>

            <View style={styles.grid}>
              {BODY_AREAS.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.gridCard, selectedArea === item.key && styles.gridCardActive]}
                  onPress={() => handleSelectArea(item)}
                >
                  <Text style={styles.gridEmoji}>{item.emoji}</Text>
                  <Text style={styles.gridLabel}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Describe your symptoms</Text>
            <Text style={styles.stepSub}>Provide brief details for the doctor's preview</Text>

            <TextInput
              style={styles.textArea}
              placeholder="Describe what you are experiencing, e.g. acute chest tightness, dry cough for 3 days..."
              placeholderTextColor={COLORS.textMuted}
              multiline={true}
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top"
            />

            <Text style={[styles.stepTitle, { marginTop: 24 }]}>What is the urgency level?</Text>
            <View style={styles.urgencyGrid}>
              {[
                { key: 'not-urgent', label: '📅 Not Urgent', desc: 'Routine checkup or follow-up' },
                { key: 'today', label: '⚡ Urgent Today', desc: 'Need consultation within a few hours' },
                { key: 'emergency', label: '🚨 Emergency', desc: 'Needs critical attention immediately' },
              ].map((u) => (
                <TouchableOpacity
                  key={u.key}
                  style={[
                    styles.urgencyCard,
                    urgency === u.key && styles.urgencyCardActive,
                    urgency === u.key && u.key === 'emergency' && styles.urgencyEmergency,
                  ]}
                  onPress={() => setUrgency(u.key as any)}
                >
                  <Text style={styles.urgencyTitle}>{u.label}</Text>
                  <Text style={styles.urgencyDesc}>{u.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <PrimaryButton
          title={step === 3 ? 'Show Clinics & Doctors →' : 'Continue'}
          onPress={handleNext}
          style={{ marginTop: 32 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  progressRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingBottom: 10,
    gap: 12,
  },
  progressSegment: {
    flex: 1,
    alignItems: 'center',
  },
  progressIndicator: {
    height: 4,
    width: '100%',
    backgroundColor: COLORS.divider,
    borderRadius: 2,
    marginBottom: 4,
  },
  progressActive: {
    backgroundColor: COLORS.primaryBlue,
  },
  progressLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  progressLabelActive: {
    color: COLORS.primaryBlue,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  stepContainer: {
    gap: 12,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  stepSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: -4,
    marginBottom: 10,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 18,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOW.card,
  },
  optionCardActive: {
    borderColor: COLORS.primaryBlue,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  optionSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  inputGroup: {
    marginTop: 16,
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
    backgroundColor: '#FFFFFF',
    color: COLORS.textDark,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridCard: {
    width: '31%',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: 1,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOW.card,
  },
  gridCardActive: {
    borderColor: COLORS.primaryBlue,
  },
  gridEmoji: {
    fontSize: 28,
  },
  gridLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
    textAlign: 'center',
    marginTop: 6,
  },
  textArea: {
    height: 120,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: COLORS.divider,
    borderRadius: RADIUS.card,
    padding: 12,
    fontSize: 15,
    color: COLORS.textDark,
  },
  urgencyGrid: {
    gap: 10,
  },
  urgencyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOW.card,
  },
  urgencyCardActive: {
    borderColor: COLORS.primaryBlue,
  },
  urgencyEmergency: {
    borderColor: COLORS.emergencyRed,
    backgroundColor: COLORS.emergencyRed + '05',
  },
  urgencyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  urgencyDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});