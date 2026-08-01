import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_HOSPITALS, MOCK_PATIENT } from '@/constants';

import { useAuthStore } from '@/store/useAuthStore';

const statusColor = (s: 'clear' | 'moderate' | 'busy') =>
  ({ clear: COLORS.tealGreen, moderate: COLORS.warningAmber, busy: COLORS.emergencyRed }[s]);

import { useLangStore } from '@/store/useLangStore';

const statusLabel = (s: 'clear' | 'moderate' | 'busy') =>
  ({ clear: '< 20 min', moderate: '20–45 min', busy: '45+ min' }[s]);

export default function HomeScreen() {
  const hour = new Date().getHours();
  const { patient } = useAuthStore();
  const { language, setLanguage, t } = useLangStore();

  const greetPrefix = hour < 12 ? t('greeting') : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const patientName = patient ? patient.name : 'Nimal Perera';
  const initials = patientName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handleToggleLang = () => {
    const nextLang = language === 'EN' ? 'SI' : language === 'SI' ? 'TA' : 'EN';
    setLanguage(nextLang);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.appName}>{t('appName')}</Text>
        <View style={styles.topBarRight}>
          <TouchableOpacity style={styles.langPill} onPress={handleToggleLang}>
            <Text style={styles.langText}>🌐 {language}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileAvatar} onPress={() => router.push('/profile')}>
            <Text style={styles.profileAvatarText}>{initials}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Greeting Card - Upgraded with Linear Gradient */}
        <LinearGradient
          colors={[COLORS.primaryDark, COLORS.primaryBlue]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.greetCard, SHADOW.elevated]}
        >
          <Text style={styles.greetText}>{greetPrefix}, {patientName.split(' ')[0]} 👋</Text>
          <Text style={styles.greetDate}>Tuesday, 29 July 2026</Text>
          <TouchableOpacity style={styles.bookingPill}>
            <Text style={styles.bookingPillText}>👤 {t('bookingFor')} ▾</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Active Token Card - Upgraded with Purple/Pink Gradient */}
        <LinearGradient
          colors={[COLORS.tokenPurple, COLORS.tokenMagenta]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.tokenCard, SHADOW.token]}
        >
          <Text style={styles.tokenCardTop}>📅 {t('tomorrowToken')}</Text>
          <Text style={styles.tokenCardSub}>🏥 National Hospital, Colombo</Text>
          <View style={styles.tokenRow}>
            <View style={styles.tokenBadge}><Text style={styles.tokenBadgeText}>🎫 {t('tokenPass')} #047</Text></View>
            <Text style={styles.tokenMeta}>Dr. R. Perera · Room 3</Text>
          </View>
          <TouchableOpacity style={styles.trackBtn} onPress={() => router.push('/(tabs)/queue')}>
            <Text style={styles.trackBtnText}>{t('myQueue')} →</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Quick Actions */}
        <Text style={styles.sectionHead}>{t('myQueue') === 'My Queue' ? 'Quick Actions' : 'ක්‍රියාකාරකම්'}</Text>
        <View style={styles.quickGrid}>
          {[
            { emoji: '🔍', label: t('findClinic'), onPress: () => router.push('/clinic/search') },
            { emoji: '📅', label: t('bookNow'),    onPress: () => router.push('/booking/symptoms') },
            { emoji: '⏱',  label: t('myQueue'),    onPress: () => router.push('/(tabs)/queue') },
            { emoji: '📋', label: t('history'),     onPress: () => router.push('/(tabs)/appointments') },
          ].map((item) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.quickCard, SHADOW.card]}
              onPress={item.onPress}
              activeOpacity={0.9}
            >
              <View style={styles.quickEmojiWrap}>
                <Text style={styles.quickEmoji}>{item.emoji}</Text>
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Nearby Hospitals */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionHeadNoMargin}>{t('nearbyHospitals')}</Text>
          <TouchableOpacity onPress={() => router.push('/clinic/search')}>
            <Text style={styles.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hosScroll}>
          {MOCK_HOSPITALS.map((h) => (
            <TouchableOpacity
              key={h.id}
              style={[styles.hosCard, SHADOW.card]}
              onPress={() => router.push({ pathname: '/clinic/[id]', params: { id: h.id } })}
              activeOpacity={0.9}
            >
              <Text style={styles.hosName} numberOfLines={2}>{h.name}</Text>
              <Text style={styles.hosDist}>📍 {h.distance} away</Text>
              <View style={styles.deptRow}>
                {h.departments.slice(0, 2).map((d) => (
                  <View key={d.id} style={styles.deptChip}>
                    <Text style={styles.deptChipText}>{d.icon} {d.name.split(' ')[0]}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.hosCardFooter}>
                <View style={[styles.statusPill, { backgroundColor: statusColor(h.overallStatus) + '15' }]}>
                  <View style={[styles.statusDot, { backgroundColor: statusColor(h.overallStatus) }]} />
                  <Text style={[styles.statusText, { color: statusColor(h.overallStatus) }]}>{statusLabel(h.overallStatus)}</Text>
                </View>
                <Text style={styles.viewLink}>OPD →</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Staff Login Link */}
        <TouchableOpacity style={styles.staffLink} onPress={() => router.push('/staff/login')}>
          <Text style={styles.staffLinkText}>🏥 Hospital Staff Console Login →</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: COLORS.appBg },
  topBar:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  topBarRight:    { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profileAvatar:  { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primaryBlue, alignItems: 'center', justifyContent: 'center' },
  profileAvatarText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  appName:        { fontSize: 22, fontWeight: '800', color: COLORS.primaryBlue, letterSpacing: -0.5 },
  langPill:       { backgroundColor: COLORS.appBg, borderRadius: RADIUS.pill, paddingHorizontal: 12, paddingVertical: 5 },
  langText:       { fontSize: 11, color: COLORS.textMuted, fontWeight: '700' },
  scroll:         { flex: 1 },
  greetCard:      { margin: 16, borderRadius: RADIUS.card, padding: 24, overflow: 'hidden' },
  greetText:      { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  greetDate:      { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4, fontWeight: '600' },
  bookingPill:    { marginTop: 16, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 6, alignSelf: 'flex-start' },
  bookingPillText:{ color: '#fff', fontSize: 12, fontWeight: '700' },
  tokenCard:      { marginHorizontal: 16, marginBottom: 8, borderRadius: RADIUS.heroCard, padding: 24, overflow: 'hidden' },
  tokenCardTop:   { color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
  tokenCardSub:   { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4, fontWeight: '600' },
  tokenRow:       { flexDirection: 'row', alignItems: 'center', marginTop: 14, gap: 10 },
  tokenBadge:     { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: RADIUS.badge, paddingHorizontal: 10, paddingVertical: 5 },
  tokenBadgeText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  tokenMeta:      { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '600' },
  trackBtn:       { marginTop: 20, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)', borderRadius: RADIUS.button, paddingVertical: 10, paddingHorizontal: 20, alignSelf: 'flex-end', backgroundColor: 'rgba(255,255,255,0.1)' },
  trackBtnText:   { color: '#fff', fontSize: 13, fontWeight: '800' },
  sectionHead:    { fontSize: 16, fontWeight: '800', color: COLORS.textDark, marginHorizontal: 20, marginTop: 24, marginBottom: 12, letterSpacing: -0.3 },
  sectionHeadNoMargin: { fontSize: 16, fontWeight: '800', color: COLORS.textDark, letterSpacing: -0.3 },
  sectionRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 20, marginTop: 24, marginBottom: 12 },
  seeAll:         { fontSize: 13, color: COLORS.primaryBlue, fontWeight: '700' },
  quickGrid:      { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, gap: 12 },
  quickCard:      { width: '48%', backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 18, alignItems: 'center', borderWidth: 1, borderColor: COLORS.divider },
  quickEmojiWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.appBg, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  quickEmoji:     { fontSize: 24 },
  quickLabel:     { fontSize: 13, color: COLORS.textDark, fontWeight: '700' },
  hosScroll:      { paddingLeft: 16, paddingRight: 4, paddingBottom: 10 },
  hosCard:        { width: 220, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16, marginRight: 12, borderWidth: 1, borderColor: COLORS.divider },
  hosName:        { fontSize: 14, fontWeight: '800', color: COLORS.textDark, lineHeight: 18 },
  hosDist:        { fontSize: 12, color: COLORS.textMuted, marginTop: 4, fontWeight: '600' },
  deptRow:        { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 10 },
  deptChip:       { backgroundColor: COLORS.appBg, borderRadius: RADIUS.pill, paddingHorizontal: 8, paddingVertical: 4 },
  deptChipText:   { fontSize: 10, color: COLORS.textMuted, fontWeight: '600' },
  hosCardFooter:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 12 },
  statusPill:     { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 4 },
  statusDot:      { width: 6, height: 6, borderRadius: 3 },
  statusText:     { fontSize: 11, fontWeight: '700' },
  viewLink:       { fontSize: 12, color: COLORS.primaryBlue, fontWeight: '700' },
  staffLink:      { alignSelf: 'center', marginTop: 32, padding: 10 },
  staffLinkText:  { fontSize: 12, color: COLORS.textMuted, fontWeight: '700' },
});
