import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';

export default function QueuePauseScreen() {
  const [reason, setReason] = useState('Lunch break');
  const [duration, setDuration] = useState('15 mins');
  const [notify, setNotify] = useState(true);
  const [loading, setLoading] = useState(false);

  const reasons = ['Lunch break', 'Ward rounds', 'Doctor delayed', 'Emergency', 'System update'];
  const durations = ['10 mins', '15 mins', '30 mins', '45 mins', '1 hour'];

  const handlePause = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        'OPD Queue Paused',
        `Session paused for ${duration} (${reason}). ${
          notify ? 'All waiting patients notified via SMS / push.' : ''
        }`,
        [{ text: 'Return to Dashboard', onPress: () => router.replace('/staff/dashboard') }]
      );
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Pause Queue Session" showBack={true} />
      
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Temporary Pause Session</Text>
        <Text style={styles.sub}>
          Select the reason and estimated duration. Live countdown will be shown to waiting patients.
        </Text>

        <View style={[styles.card, SHADOW.card]}>
          <Text style={styles.label}>Select Reason</Text>
          <View style={styles.chipRow}>
            {reasons.map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.chip, reason === r && styles.chipActive]}
                onPress={() => setReason(r)}
              >
                <Text style={[styles.chipText, reason === r && styles.chipTextActive]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>Estimated Duration</Text>
          <View style={styles.chipRow}>
            {durations.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.chip, duration === d && styles.chipActive]}
                onPress={() => setDuration(d)}
              >
                <Text style={[styles.chipText, duration === d && styles.chipTextActive]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notify Option */}
        <TouchableOpacity
          style={styles.notifyRow}
          onPress={() => setNotify(!notify)}
        >
          <View style={[styles.checkbox, notify && styles.checkboxActive]}>
            {notify && <Text style={styles.checkboxTick}>✓</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.notifyLabel}>Notify All Waiting Patients</Text>
            <Text style={styles.notifySub}>Sends an automated delay notice to Nimal and others.</Text>
          </View>
        </TouchableOpacity>

        <PrimaryButton
          title="Confirm & Pause Session"
          onPress={handlePause}
          loading={loading}
          variant="danger"
          style={{ marginTop: 24 }}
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  sub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 16,
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.appBg,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
  },
  chipActive: {
    backgroundColor: COLORS.emergencyRed,
    borderColor: COLORS.emergencyRed,
  },
  chipText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 16,
  },
  notifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
    paddingHorizontal: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: COLORS.divider,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  checkboxTick: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  notifyLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  notifySub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
