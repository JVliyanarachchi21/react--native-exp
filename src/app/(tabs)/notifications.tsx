import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_NOTIFICATIONS } from '@/constants';
import type { Notification, NotificationType } from '@/types';

const notifConfig: Record<NotificationType, { emoji: string; color: string }> = {
  queue:     { emoji: '⏱', color: COLORS.tokenPurple },
  booking:   { emoji: '📅', color: COLORS.primaryBlue },
  delay:     { emoji: '⚠️', color: COLORS.warningAmber },
  served:    { emoji: '✅', color: COLORS.successGreen },
  emergency: { emoji: '🚨', color: COLORS.emergencyRed },
};

function NotifCard({ notif, onPress }: { notif: Notification; onPress: () => void }) {
  const cfg = notifConfig[notif.type];
  return (
    <TouchableOpacity
      style={[styles.card, !notif.read && styles.cardUnread, SHADOW.card, { borderLeftColor: cfg.color }]}
      onPress={onPress}
    >
      <View style={[styles.iconCircle, { backgroundColor: cfg.color + '22' }]}>
        <Text style={styles.iconEmoji}>{cfg.emoji}</Text>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTitleRow}>
          <Text style={[styles.cardTitle, !notif.read && styles.cardTitleBold]}>{notif.title}</Text>
          {!notif.read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.cardPreview} numberOfLines={2}>{notif.preview}</Text>
        <Text style={styles.cardTime}>{notif.timestamp}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const [filter, setFilter] = useState<'all' | NotificationType>('all');
  const filters = ['all', 'queue', 'booking', 'delay', 'served', 'emergency'] as const;
  const filtered = filter === 'all' ? MOCK_NOTIFICATIONS : MOCK_NOTIFICATIONS.filter(n => n.type === filter);
  const unreadCount = MOCK_NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Notifications</Text>
        <TouchableOpacity>
          <Text style={styles.markAllRead}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
        {filters.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? `All (${unreadCount})` : f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {filtered.map(n => (
          <NotifCard
            key={n.id}
            notif={n}
            onPress={() => router.push({ pathname: '/notification/[id]', params: { id: n.id } })}
          />
        ))}

        {/* Staff login shortcut */}
        <TouchableOpacity style={styles.staffCard} onPress={() => router.push('/staff/login')}>
          <Text style={styles.staffCardText}>👨‍⚕️ Staff / Doctor Login →</Text>
          <Text style={styles.staffCardSub}>Access Doctor Console or Admin Panel</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.appBg },
  topBar:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  topTitle:         { fontSize: FONT_SIZE.screenTitle, fontWeight: '700', color: COLORS.textDark },
  markAllRead:      { fontSize: 13, color: COLORS.primaryBlue, fontWeight: '600' },
  filterScroll:     { backgroundColor: '#fff', maxHeight: 50 },
  filterContent:    { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  filterChip:       { paddingHorizontal: 14, paddingVertical: 6, borderRadius: RADIUS.pill, backgroundColor: COLORS.appBg, borderWidth: 1.5, borderColor: COLORS.divider },
  filterChipActive: { backgroundColor: COLORS.primaryBlue, borderColor: COLORS.primaryBlue },
  filterText:       { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  scroll:           { flex: 1 },
  card:             { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: RADIUS.card, padding: 14, borderLeftWidth: 4, gap: 12 },
  cardUnread:       { backgroundColor: '#F0F7FF' },
  iconCircle:       { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  iconEmoji:        { fontSize: 20 },
  cardBody:         { flex: 1 },
  cardTitleRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle:        { fontSize: FONT_SIZE.body, color: COLORS.textDark, flex: 1 },
  cardTitleBold:    { fontWeight: '700' },
  unreadDot:        { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primaryBlue },
  cardPreview:      { fontSize: FONT_SIZE.caption, color: COLORS.textMuted, marginTop: 4, lineHeight: 18 },
  cardTime:         { fontSize: FONT_SIZE.micro, color: COLORS.textMuted, marginTop: 6 },
  staffCard:        { margin: 16, marginTop: 20, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16, borderWidth: 1.5, borderColor: COLORS.divider, alignItems: 'center' },
  staffCardText:    { fontSize: FONT_SIZE.body, color: COLORS.primaryBlue, fontWeight: '700' },
  staffCardSub:     { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
});
