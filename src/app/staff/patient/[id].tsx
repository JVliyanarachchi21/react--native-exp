import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';

export default function PatientDetailScreen() {
  const params = useLocalSearchParams();
  const [notes, setNotes] = useState('');
  const [prescription, setPrescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFinish = () => {
    if (!notes.trim()) {
      Alert.alert('Missing Info', 'Please add clinical consultation notes.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert('Consultation Finished', `Patient consultation for Token #${params.id} is marked complete.`, [
        { text: 'Back to Dashboard', onPress: () => router.replace('/staff/dashboard') }
      ]);
    }, 800);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title={`Consultation: #${params.id}`} showBack={true} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header patient card */}
          <View style={[styles.profileCard, SHADOW.card]}>
            <Text style={styles.name}>{params.name || 'Patient Name'}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaText}>👤 Gender: Male</Text>
              <Text style={styles.metaText}>🩸 Blood: O+</Text>
            </View>
            <Text style={styles.conditions}>Chronic: Hypertension</Text>
          </View>

          {/* Visit details */}
          <View style={[styles.card, SHADOW.card]}>
            <Text style={styles.sectionLabel}>Symptoms reported</Text>
            <Text style={styles.symptomsText}>"{params.symptoms || 'General chest tightness and palpitations.'}"</Text>
            
            <View style={styles.divider} />
            
            <Text style={styles.sectionLabel}>Visit Type</Text>
            <Text style={styles.valueText}>{params.visitType === 'new' ? 'New Consultation' : 'Routine Follow-up'}</Text>
          </View>

          {/* Clinical input */}
          <View style={[styles.card, SHADOW.card]}>
            <Text style={styles.sectionLabel}>Consultation Notes</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Enter clinical examination notes, diagnosis details..."
              placeholderTextColor={COLORS.textMuted}
              multiline={true}
              numberOfLines={4}
              value={notes}
              onChangeText={setNotes}
              textAlignVertical="top"
            />

            <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Prescribed Medications</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Losartan 50mg daily 1 month"
              placeholderTextColor={COLORS.textMuted}
              value={prescription}
              onChangeText={setPrescription}
            />
          </View>

          <PrimaryButton
            title="Finish Consultation & Call Next"
            onPress={handleFinish}
            loading={loading}
            style={{ marginTop: 24 }}
          />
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  profileCard: {
    backgroundColor: COLORS.primaryBlue,
    borderRadius: RADIUS.card,
    padding: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  metaText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
  },
  conditions: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 8,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 16,
  },
  sectionLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  symptomsText: {
    fontSize: 14,
    color: COLORS.textDark,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 12,
  },
  valueText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  textArea: {
    height: 100,
    backgroundColor: COLORS.appBg,
    borderRadius: RADIUS.button,
    padding: 10,
    fontSize: 14,
    color: COLORS.textDark,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
  },
  input: {
    height: 48,
    backgroundColor: COLORS.appBg,
    borderRadius: RADIUS.button,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.textDark,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
  },
});
