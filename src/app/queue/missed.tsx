import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_QUEUE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { queueService } from '@/services/queue.service';
import { useQueueStore } from '@/store/useQueueStore';

export default function MissedTurnScreen() {
  const [loading, setLoading] = useState(false);
  const resetStore = useQueueStore((state) => state.reset);

  const handleRejoin = async () => {
    setLoading(true);
    try {
      const res = await queueService.rejoinQueue(MOCK_QUEUE.token);
      if (res.success && res.data) {
        // Set new values in Zustand store
        useQueueStore.setState({
          token: Number(res.data.newToken),
          estWaitMinutes: res.data.estWaitMinutes,
          peopleAhead: Number(res.data.newToken) - MOCK_QUEUE.nowServing,
          status: 'normal',
        });
        
        Alert.alert(
          'Rejoined Successfully',
          `Your new token is #${res.data.newToken}. Please remain nearby.`,
          [{ text: 'View Tracker', onPress: () => router.replace('/(tabs)/queue') }]
        );
      } else {
        Alert.alert('Error', res.error || 'Failed to rejoin. Please see the receptionist.');
      }
    } catch {
      Alert.alert('Error', 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = () => {
    resetStore();
    router.replace('/booking/symptoms');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Turn Missed" showBack={false} />
      
      <View style={styles.container}>
        <View style={[styles.warningCard, SHADOW.elevated]}>
          <Text style={styles.emoji}>⚠️</Text>
          <Text style={styles.title}>You Missed Your Turn</Text>
          <Text style={styles.subtitle}>
            Token #{String(MOCK_QUEUE.token).padStart(3, '0')} was called for {MOCK_QUEUE.department} in {MOCK_QUEUE.room} at {MOCK_QUEUE.sessionTime}, but you were not present.
          </Text>
        </View>

        <View style={styles.actions}>
          <Text style={styles.infoText}>
            You can rejoin the end of today's queue or reschedule your appointment for another day.
          </Text>

          <PrimaryButton
            title="Rejoin Today's Queue"
            onPress={handleRejoin}
            loading={loading}
            variant="success"
          />

          <PrimaryButton
            title="Reschedule Appointment"
            onPress={handleReschedule}
            disabled={loading}
            variant="outline"
            style={{ marginTop: 8 }}
          />

          <TouchableOpacity style={styles.homeLink} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.homeText}>Back to Home Dashboard</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  warningCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.heroCard,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    borderTopWidth: 6,
    borderTopColor: COLORS.emergencyRed,
  },
  emoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  actions: {
    width: '100%',
    gap: 12,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 18,
  },
  homeLink: {
    alignItems: 'center',
    marginTop: 16,
  },
  homeText: {
    fontSize: 14,
    color: COLORS.primaryBlue,
    fontWeight: '700',
  },
});