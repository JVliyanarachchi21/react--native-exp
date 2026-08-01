import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';

export default function NotificationPreferencesScreen() {
  const [queueAlerts, setQueueAlerts] = useState(true);
  const [bookingReminders, setBookingReminders] = useState(true);
  const [delayNotifs, setDelayNotifs] = useState(true);
  const [caregiverAlerts, setCaregiverAlerts] = useState(true);
  const [useSms, setUseSms] = useState(false);
  const [usePush, setUsePush] = useState(true);

  const handleSave = () => {
    Alert.alert('Preferences Saved', 'Your alert configurations have been updated.');
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Alert Preferences" showBack={true} />
      
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Notification Channels</Text>
        <Text style={styles.sub}>Choose how you receive live queue and doctor delay alerts.</Text>

        <View style={[styles.card, SHADOW.card]}>
          {[
            { label: 'Push Notifications', val: usePush, setter: setUsePush, desc: 'Receive real-time alerts on your phone screen' },
            { label: 'SMS / Text Messages', val: useSms, setter: setUseSms, desc: 'Fallback text alerts to your mobile number' },
          ].map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.toggleRow}
              onPress={() => item.setter(!item.val)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.rowLabel}>{item.label}</Text>
                <Text style={styles.rowSub}>{item.desc}</Text>
              </View>
              <View style={[styles.toggleOuter, item.val && styles.toggleOuterActive]}>
                <View style={[styles.toggleInner, item.val && styles.toggleInnerActive]} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.title, { marginTop: 24 }]}>Alert Categories</Text>
        <View style={[styles.card, SHADOW.card]}>
          {[
            { label: 'Live Queue Alerts', val: queueAlerts, setter: setQueueAlerts, desc: 'We notify you 3 tokens before your consultation' },
            { label: 'Booking Confirmations', val: bookingReminders, setter: setBookingReminders, desc: 'Receive instant confirmation and OPD passes' },
            { label: 'Session Delays', val: delayNotifs, setter: setDelayNotifs, desc: 'Notifications if doctor sessions are running late' },
            { label: 'Caregiver Alerts', val: caregiverAlerts, setter: setCaregiverAlerts, desc: 'Receive emergency and status updates for dependents' },
          ].map((item, idx) => (
            <View key={item.label}>
              {idx > 0 && <View style={styles.divider} />}
              <TouchableOpacity
                style={styles.toggleRow}
                onPress={() => item.setter(!item.val)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowLabel}>{item.label}</Text>
                  <Text style={styles.rowSub}>{item.desc}</Text>
                </View>
                <View style={[styles.toggleOuter, item.val && styles.toggleOuterActive]}>
                  <View style={[styles.toggleInner, item.val && styles.toggleInnerActive]} />
                </View>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <PrimaryButton
          title="Save Settings"
          onPress={() => {
            router.back();
          }}
          style={{ marginTop: 32 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

// Alert polyfill since React Native Alert requires importing Alert
import { Alert } from 'react-native';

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
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  sub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 16,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  rowSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 16,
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
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 4,
  },
});