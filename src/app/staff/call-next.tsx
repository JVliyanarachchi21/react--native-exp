import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, Animated } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_STAFF_QUEUE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { eventBroker } from '@/services/eventBroker';

export default function CallNextScreen() {
  const nextPatient = MOCK_STAFF_QUEUE.find(p => p.status === 'next') || MOCK_STAFF_QUEUE[4];
  
  const [countdown, setCountdown] = useState(120); // 2 minutes
  const [calling, setCalling] = useState(false);
  const flashAnim = useRef(new Animated.Value(1)).current;

  // Flash indicator animation
  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;
    if (calling) {
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(flashAnim, { toValue: 0.3, duration: 500, useNativeDriver: true }),
          Animated.timing(flashAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      );
      animation.start();
    } else {
      flashAnim.setValue(1);
    }
    return () => animation?.stop();
  }, [calling]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const triggerCallOut = () => {
    setCalling(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Broadcast the next patient call to the eventBroker!
    eventBroker.publish('doctor_call_next', nextPatient.token);

    // Simulate audio call completion after 4 seconds
    setTimeout(() => {
      setCalling(false);
      Alert.alert('Announcement Done', `Audio callout broadcasted: "Token ${nextPatient.token}, please proceed to Room 3."`);
    }, 4000);
  };

  const simulateCallUserToken = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    
    // Publish token #47 (the patient's active token pass)
    eventBroker.publish('doctor_call_next', 47);
    
    Alert.alert(
      'Test Simulator Triggered',
      'Calling Token #047 (Nimal Perera). Tap Return to Patient App to witness real-time sync!',
      [{ text: 'OK' }]
    );
  };

  const handlePatientArrived = () => {
    // Navigate to patient detail
    router.replace({
      pathname: '/staff/patient/[id]',
      params: {
        id: String(nextPatient.token),
        name: nextPatient.name,
        visitType: nextPatient.visitType,
        symptoms: nextPatient.symptoms,
        status: 'in-room',
      }
    });
  };

  const handleMarkAbsent = () => {
    Alert.alert(
      'Mark as Absent?',
      'This token will be marked absent. Patient can rejoin the queue later.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: () => {
            nextPatient.status = 'absent';
            router.replace('/staff/dashboard');
          }
        }
      ]
    );
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Calling Patient" showBack={true} />
      
      <View style={styles.container}>
        <Animated.View style={[styles.callCard, SHADOW.elevated, { opacity: flashAnim }]}>
          <Text style={styles.callingLabel}>{calling ? '🔊 BROADCASTING AUDIO CALLOUT' : 'READY TO CALL'}</Text>
          <Text style={styles.tokenNum}>#{String(nextPatient.token).padStart(3, '0')}</Text>
          <Text style={styles.patientName}>{nextPatient.name}</Text>
          <Text style={styles.subInfo}>{nextPatient.visitType === 'new' ? 'New consultation' : 'Follow-up'}</Text>
        </Animated.View>

        <View style={styles.countdownRow}>
          <Text style={styles.timerLabel}>Escalation countdown:</Text>
          <Text style={[styles.timer, countdown < 30 && { color: COLORS.emergencyRed }]}>
            {formatTime(countdown)}
          </Text>
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            title="📢 Trigger Audio Announcement"
            onPress={triggerCallOut}
            loading={calling}
            style={{ backgroundColor: COLORS.warningAmber }}
          />

          <PrimaryButton
            title="⚡ Test Call Token #047 (Simulate User Turn)"
            onPress={simulateCallUserToken}
            style={{ backgroundColor: COLORS.tokenPurple }}
          />

          <PrimaryButton
            title="✅ Patient Arrived (Start Consultation)"
            onPress={handlePatientArrived}
            disabled={calling}
            variant="success"
            style={{ marginTop: 8 }}
          />

          {countdown === 0 && (
            <PrimaryButton
              title="🔴 Mark Patient as Absent"
              onPress={handleMarkAbsent}
              disabled={calling}
              variant="danger"
              style={{ marginTop: 8 }}
            />
          )}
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
  callCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.heroCard,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    borderWidth: 2,
    borderColor: COLORS.primaryBlue,
  },
  callingLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryBlue,
    letterSpacing: 1,
    marginBottom: 16,
  },
  tokenNum: {
    fontSize: 64,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  patientName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 8,
  },
  subInfo: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerLabel: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  timer: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  actions: {
    width: '100%',
    gap: 8,
  },
});