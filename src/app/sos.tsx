import React, { useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, Animated, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { useAuthStore } from '@/store/useAuthStore';
import { useQueueStore } from '@/store/useQueueStore';

export default function SOSScreen() {
  const [phase, setPhase] = useState<'ready' | 'holding' | 'sent'>('ready');
  const holdProgress = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const holdAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const { patient } = useAuthStore();
  const { hospital, token, department } = useQueueStore();

  const patientName = patient?.name || 'Unknown Patient';
  const caregiverPhone = patient?.caregiver?.phone || 'No caregiver registered';
  const tokenDisplay = token ? String(token).padStart(3, '0') : '---';
  const hospitalDisplay = hospital || 'National Hospital, Colombo';

  React.useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const onPressIn = () => {
    setPhase('holding');
    holdAnimation.current = Animated.timing(holdProgress, {
      toValue: 1, duration: 2000, useNativeDriver: false,
    });
    holdAnimation.current.start(({ finished }) => {
      if (finished) setPhase('sent');
    });
  };

  const onPressOut = () => {
    if (phase === 'sent') return;
    holdAnimation.current?.stop();
    setPhase('ready');
    Animated.timing(holdProgress, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  };

  return (
    <LinearGradient
      colors={[COLORS.emergencyRed, COLORS.emergencyLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.safe}>
        {/* Top */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.cancelText}>✕ Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.topTitle}>Emergency SOS</Text>
          <View style={{ width: 70 }} />
        </View>

        <View style={styles.content}>
          {phase !== 'sent' ? (
            <>
              {/* Alert icon */}
              <Animated.Text style={[styles.alertIcon, { transform: [{ scale: pulseAnim }] }]}>⚠️</Animated.Text>
              <Text style={styles.heading}>EMERGENCY SOS</Text>
              <Text style={styles.subtext}>Hold the button for 2 seconds to send</Text>

              {/* Info card */}
              <View style={[styles.infoCard, SHADOW.card]}>
                <Text style={styles.infoText}>👤 {patientName} · Token #{tokenDisplay}</Text>
                <Text style={styles.infoText}>🏥 {hospitalDisplay}</Text>
                <Text style={styles.infoText}>📍 Your GPS location will be shared</Text>
                <Text style={styles.infoText}>📞 Caregiver: {caregiverPhone} will be notified</Text>
              </View>

              {/* Hold Button */}
              <View style={styles.holdWrap}>
                <Animated.View style={[styles.holdOuter, { transform: [{ scale: pulseAnim }] }]} />
                <TouchableOpacity
                  style={styles.holdBtn}
                  onPressIn={onPressIn}
                  onPressOut={onPressOut}
                  activeOpacity={0.85}
                >
                  <Animated.View style={[styles.holdProgress, {
                    borderColor: holdProgress.interpolate({ inputRange: [0, 1], outputRange: ['transparent', '#fff'] }),
                  }]} />
                  <Text style={styles.holdIcon}>📞</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.holdInstruction}>
                {phase === 'holding' ? 'Release to cancel' : 'HOLD TO SEND'}
              </Text>
            </>
          ) : (
            /* Sent state */
            <View style={styles.sentWrap}>
              <Text style={styles.sentIcon}>✅</Text>
              <Text style={styles.sentTitle}>SOS Sent!</Text>
              <Text style={styles.sentSub}>Help is on the way</Text>

              <View style={[styles.statusCard, SHADOW.card]}>
                <Text style={styles.statusHead}>Response Status</Text>
                {[
                  { icon: '🔴', text: 'SOS received by security', done: true },
                  { icon: '🟡', text: 'Security team dispatched', done: true },
                  { icon: '🟢', text: 'Help arriving — ETA ~3 minutes', done: false },
                ].map((s, i) => (
                  <View key={i} style={styles.statusRow}>
                    <Text style={styles.statusIcon}>{s.icon}</Text>
                    <Text style={[styles.statusText, !s.done && styles.statusPending]}>{s.text}</Text>
                    {s.done && <Text style={styles.statusCheck}>✓</Text>}
                  </View>
                ))}
              </View>

              <View style={[styles.caregiverBanner, SHADOW.card]}>
                <Text style={styles.caregiverText}>✅ Caregiver notified: {caregiverPhone}</Text>
              </View>

              <TouchableOpacity style={styles.cancelSOS} onPress={() => {
                Alert.alert('Cancel SOS?', 'Was this sent by accident?', [
                  { text: 'No, keep active', style: 'cancel' },
                  { text: 'Yes, cancel', style: 'destructive', onPress: () => router.back() },
                ]);
              }}>
                <Text style={styles.cancelSOSText}>Cancel SOS (accidental)</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1 },
  topBar:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  cancelText:       { color: 'rgba(255,255,255,0.8)', fontSize: FONT_SIZE.body, fontWeight: '700', width: 70 },
  topTitle:         { color: '#fff', fontSize: FONT_SIZE.cardTitle, fontWeight: '800', letterSpacing: -0.5 },
  content:          { flex: 1, alignItems: 'center', paddingHorizontal: 20, paddingTop: 20 },
  alertIcon:        { fontSize: 56, marginBottom: 12 },
  heading:          { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  subtext:          { color: 'rgba(255,255,255,0.7)', fontSize: FONT_SIZE.body, marginTop: 8, marginBottom: 24, fontWeight: '600' },
  infoCard:         { width: '100%', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: RADIUS.card, padding: 18, marginBottom: 32, gap: 8 },
  infoText:         { color: 'rgba(255,255,255,0.92)', fontSize: 13, fontWeight: '600' },
  holdWrap:         { alignItems: 'center', justifyContent: 'center', width: 130, height: 130, marginBottom: 12 },
  holdOuter:        { position: 'absolute', width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.18)' },
  holdBtn:          { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)' },
  holdProgress:     { position: 'absolute', width: 100, height: 100, borderRadius: 50, borderWidth: 3 },
  holdIcon:         { fontSize: 36 },
  holdInstruction:  { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  sentWrap:         { alignItems: 'center', width: '100%' },
  sentIcon:         { fontSize: 72, marginBottom: 12 },
  sentTitle:        { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  sentSub:          { color: 'rgba(255,255,255,0.8)', fontSize: FONT_SIZE.body, marginBottom: 24, fontWeight: '600' },
  statusCard:       { width: '100%', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: RADIUS.card, padding: 18, marginBottom: 12 },
  statusHead:       { color: '#fff', fontSize: FONT_SIZE.body, fontWeight: '800', marginBottom: 12 },
  statusRow:        { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  statusIcon:       { fontSize: 16 },
  statusText:       { color: '#fff', fontSize: 13, flex: 1, fontWeight: '600' },
  statusPending:    { color: 'rgba(255,255,255,0.5)' },
  statusCheck:      { color: '#fff', fontWeight: '800' },
  caregiverBanner:  { width: '100%', backgroundColor: COLORS.tealGreen, borderRadius: RADIUS.card, padding: 14, alignItems: 'center', marginBottom: 20 },
  caregiverText:    { color: '#fff', fontSize: 13, fontWeight: '800' },
  cancelSOS:        { paddingVertical: 10 },
  cancelSOSText:    { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: '600' },
});
