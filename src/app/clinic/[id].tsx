import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { api } from '@/services/api';
import type { Hospital } from '@/types';

const statusColor = (s: 'clear' | 'moderate' | 'busy') =>
  ({ clear: COLORS.successGreen, moderate: COLORS.warningAmber, busy: COLORS.emergencyRed }[s]);

const statusLabel = (s: 'clear' | 'moderate' | 'busy') =>
  ({ clear: 'Short wait', moderate: 'Moderate wait', busy: 'Long wait' }[s]);

export default function HospitalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHospital = async () => {
      try {
        const res = await api.get(`/api/clinics/${id}`);
        if (res.data.success) {
          setHospital(res.data.data);
        }
      } catch (err) {
        console.warn('Could not load hospital from DB:', err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchHospital();
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.primaryBlue} />
          <Text style={{ color: COLORS.textMuted, marginTop: 12 }}>Loading hospital details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!hospital) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ fontSize: 40 }}>🏥</Text>
          <Text style={{ fontSize: 16, color: COLORS.textMuted, marginTop: 12, textAlign: 'center' }}>
            Hospital not found. Check your connection and try again.
          </Text>
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
            <Text style={{ color: COLORS.primaryBlue, fontWeight: '700' }}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Hospital Details</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>🏥</Text>
          <Text style={styles.heroName}>{hospital.name}</Text>
          <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>Government Hospital</Text></View>
        </View>

        {/* Info */}
        <View style={[styles.card, SHADOW.card]}>
          {[
            { icon: '📍', text: hospital.address },
            { icon: '📞', text: hospital.phone },
            { icon: '🕐', text: `OPD Hours: ${hospital.opdHours}` },
          ].map((row, i) => (
            <View key={i} style={[styles.infoRow, i > 0 && { borderTopWidth: 1, borderTopColor: COLORS.divider }]}>
              <Text style={styles.infoIcon}>{row.icon}</Text>
              <Text style={styles.infoText}>{row.text}</Text>
            </View>
          ))}
        </View>

        {/* Departments */}
        <Text style={styles.sectionHead}>OPD Departments</Text>
        {(hospital.departments || []).map(d => (
          <TouchableOpacity
            key={d.id}
            style={[styles.deptCard, SHADOW.card]}
            onPress={() => router.push({
              pathname: '/booking/symptoms',
              params: {
                hospitalId: hospital.id,
                hospitalName: hospital.name,
                departmentId: d.id,
                departmentName: d.name,
                doctorName: d.doctor,
                room: d.room,
              }
            })}
          >
            <View style={styles.deptHeader}>
              <Text style={styles.deptIcon}>{d.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.deptName}>{d.name}</Text>
                <Text style={styles.deptDoc}>{d.doctor}</Text>
              </View>
              <View style={[styles.waitTag, { backgroundColor: statusColor(d.waitStatus as any) + '20' }]}>
                <Text style={[styles.waitTagText, { color: statusColor(d.waitStatus as any) }]}>
                  {statusLabel(d.waitStatus as any)}
                </Text>
              </View>
            </View>
            <View style={styles.deptStats}>
              <Text style={styles.deptStat}>⏱ ~{d.waitMinutes} min wait</Text>
              <Text style={styles.deptStat}>🎫 {d.slotsLeft} slots left</Text>
              <Text style={styles.deptStat}>🚪 {d.room}</Text>
            </View>
            <View style={styles.bookRow}>
              <Text style={styles.bookCta}>Book This Department →</Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: COLORS.appBg },
  topBar:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  back:         { fontSize: 15, color: COLORS.primaryBlue, fontWeight: '600', width: 60 },
  topTitle:     { fontSize: FONT_SIZE.cardTitle, fontWeight: '800', color: COLORS.textDark },
  scroll:       { flex: 1 },
  hero:         { backgroundColor: COLORS.primaryBlue, alignItems: 'center', padding: 32, paddingTop: 40 },
  heroEmoji:    { fontSize: 48, marginBottom: 12 },
  heroName:     { fontSize: FONT_SIZE.sectionHead, fontWeight: '800', color: '#fff', textAlign: 'center' },
  heroBadge:    { marginTop: 10, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 6 },
  heroBadgeText:{ color: '#fff', fontSize: 12, fontWeight: '700' },
  card:         { margin: 16, backgroundColor: '#fff', borderRadius: RADIUS.card, overflow: 'hidden' },
  infoRow:      { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  infoIcon:     { fontSize: 18, width: 28 },
  infoText:     { fontSize: 13, color: COLORS.textDark, flex: 1, lineHeight: 18 },
  sectionHead:  { fontSize: 13, fontWeight: '800', color: COLORS.textMuted, paddingHorizontal: 16, marginBottom: 8 },
  deptCard:     { marginHorizontal: 16, marginBottom: 12, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16 },
  deptHeader:   { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  deptIcon:     { fontSize: 28 },
  deptName:     { fontSize: 15, fontWeight: '800', color: COLORS.textDark },
  deptDoc:      { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  waitTag:      { borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 4 },
  waitTagText:  { fontSize: 11, fontWeight: '700' },
  deptStats:    { flexDirection: 'row', gap: 12, marginBottom: 12 },
  deptStat:     { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  bookRow:      { borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 10 },
  bookCta:      { color: COLORS.primaryBlue, fontWeight: '800', fontSize: 13 },
});
