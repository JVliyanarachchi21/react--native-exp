import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_NOTIFICATIONS } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useNotifStore } from '@/store/useNotifStore';
import type { Notification } from '@/types';

export default function NotificationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { notifications, markAsRead, clearNotification } = useNotifStore();
  const [notif, setNotif] = useState<Notification | null>(null);

  useEffect(() => {
    const found = notifications.find((n) => n.id === id) || MOCK_NOTIFICATIONS.find((n) => n.id === id);
    if (found) {
      setNotif(found);
      markAsRead(found.id);
    }
  }, [id, notifications]);

  const handleDelete = () => {
    if (notif) {
      clearNotification(notif.id);
      router.back();
    }
  };

  const handleAction = () => {
    if (!notif) return;
    
    // Custom navigation routing based on notification metadata
    if (notif.type === 'queue') {
      router.push('/(tabs)/queue');
    } else if (notif.type === 'booking') {
      router.push('/booking/token');
    } else {
      router.push('/(tabs)');
    }
  };

  if (!notif) {
    return (
      <SafeAreaView style={styles.safe}>
        <TopBar title="Alert Detail" showBack={true} />
        <View style={styles.center}>
          <Text style={styles.errorText}>Notification not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Notification Details" showBack={true} />
      
      <View style={styles.container}>
        <View style={[styles.card, SHADOW.card]}>
          <View style={styles.header}>
            <Text style={styles.time}>{notif.timestamp}</Text>
            <View style={styles.badge}><Text style={styles.badgeText}>{notif.type}</Text></View>
          </View>

          <Text style={styles.title}>{notif.title}</Text>
          <Text style={styles.message}>{notif.fullMessage}</Text>
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            title="View Details / Action"
            onPress={handleAction}
          />

          <PrimaryButton
            title="Delete Notification"
            onPress={handleDelete}
            variant="outline"
            style={styles.deleteBtn}
          />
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  container: {
    flex: 1,
    padding: 16,
    gap: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  time: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: COLORS.appBg,
    borderRadius: RADIUS.badge,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryBlue,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 22,
  },
  actions: {
    gap: 10,
  },
  deleteBtn: {
    borderColor: COLORS.emergencyRed,
  },
});
