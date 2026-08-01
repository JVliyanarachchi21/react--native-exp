import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/services/api';
import type { Appointment } from '@/types';

const statusConfig = {
  confirmed:       { label: '✅ Confirmed',       color: COLORS.successGreen, bg: '#E8F5E9' },
  pending_payment: { label: '⏳ Pending Payment',  color: COLORS.warningAmber, bg: '#FFF3E0' },
  pending:         { label: '⏳ Pending',          color: COLORS.warningAmber, bg: '#FFF3E0' },
  served:          { label: '✅ Served',           color: COLORS.textMuted,    bg: COLORS.appBg },
  cancelled:       { label: '✕ Cancelled',        color: COLORS.emergencyRed, bg: '#FFEBEE' },
  missed:          { label: '⚠ Missed',           color: COLORS.warningAmber, bg: '#FFF3E0' },
} as const;

function AppointmentCard({ appt }: { appt: Appointment }) {
  const cfg = statusConfig[appt.status as keyof typeof statusConfig] || statusConfig.pending;
  return (
    <View style={[styles.card, SHADOW.card, appt.status === 'served' && styles.cardDim]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardDept}>{appt.department}</Text>
        <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
          <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>
      <Text style={styles.cardDoctor}>👨‍⚕️ {appt.doctorName}</Text>
      <Text style={styles.cardMeta}>🏥 {appt.hospital}</Text>
      <Text style={styles.cardMeta}>📅 {appt.date} · {appt.time}</Text>
      <Text style={styles.cardToken}>🎫 Token #{appt.token} · {appt.room}</Text>
      {(appt.status === 'confirmed' || appt.status === 'pending') && (
        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionBtnText}>↩ Reschedule</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDanger]}>
            <Text style={[styles.actionBtnText, { color: COLORS.emergencyRed }]}>✕ Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
      {appt.status === 'served' && (
        <TouchableOpacity style={styles.bookAgainBtn}>
          <Text style={styles.bookAgainText}>Book Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function AppointmentsScreen() {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const { patient } = useAuthStore();

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!patient?.id) { setLoading(false); return; }
      try {
        const res = await api.get(`/api/booking/list/${patient.id}`);
        if (res.data.success && Array.isArray(res.data.data)) {
          // Map DB columns to Appointment type
          const mapped: Appointment[] = res.data.data.map((row: any) => ({
            id: row.id,
            patientId: row.patient_id,
            hospital: row.hospital_name,
            department: row.department,
            doctorName: row.doctor_name,
            room: row.room,
            date: row.date,
            time: row.time,
            token: row.token,
            status: row.status,
            visitType: row.visit_type as any,
            symptoms: row.symptoms,
          }));
          setAppointments(mapped);
        }
      } catch (err) {
        console.warn('Could not load appointments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [patient?.id]);

  const upcoming = appointments.filter(a => a.status === 'confirmed' || a.status === 'pending' || a.status === 'pending_payment');
  const past = appointments.filter(a => a.status === 'served' || a.status === 'cancelled' || a.status === 'missed');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>My Appointments</Text>
        <TouchableOpacity style={styles.langPill}>
          <Text style={styles.langText}>EN | SI | TA</Text>
        </TouchableOpacity>
      </View>

      {/* Segment */}
      <View style={styles.segmentWrap}>
        {(['upcoming', 'past'] as const).map(t => (
          <TouchableOpacity key={t} style={[styles.segmentBtn, tab === t && styles.segmentActive]} onPress={() => setTab(t)}>
            <Text style={[styles.segmentText, tab === t && styles.segmentTextActive]}>
              {t === 'upcoming' ? 'Upcoming' : 'Past'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={{ paddingTop: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={COLORS.primaryBlue} />
            <Text style={{ color: COLORS.textMuted, marginTop: 12 }}>Loading appointments from database...</Text>
          </View>
        ) : (
          <>
            {(tab === 'upcoming' ? upcoming : past).map(a => (
              <AppointmentCard key={a.id} appt={a} />
            ))}

            {(tab === 'upcoming' ? upcoming : past).length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📅</Text>
                <Text style={styles.emptyTitle}>No {tab} appointments</Text>
                <TouchableOpacity style={styles.findClinicBtn} onPress={() => router.push('/clinic/search')}>
                  <Text style={styles.findClinicText}>Find a Clinic →</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        <TouchableOpacity style={styles.newApptBtn} onPress={() => router.push('/booking/symptoms')}>
          <Text style={styles.newApptText}>+ Book New Appointment</Text>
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
  langPill:         { backgroundColor: COLORS.appBg, borderRadius: RADIUS.pill, paddingHorizontal: 12, paddingVertical: 5 },
  langText:         { fontSize: 12, color: COLORS.primaryBlue, fontWeight: '600' },
  segmentWrap:      { flexDirection: 'row', backgroundColor: '#fff', paddingHorizontal: 20, paddingBottom: 0, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  segmentBtn:       { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  segmentActive:    { borderBottomColor: COLORS.primaryBlue },
  segmentText:      { fontSize: FONT_SIZE.body, color: COLORS.textMuted, fontWeight: '600' },
  segmentTextActive:{ color: COLORS.primaryBlue },
  scroll:           { flex: 1 },
  card:             { margin: 16, marginBottom: 0, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16, borderLeftWidth: 4, borderLeftColor: COLORS.primaryBlue },
  cardDim:          { borderLeftColor: COLORS.divider },
  cardHeader:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardDept:         { fontSize: FONT_SIZE.body, fontWeight: '700', color: COLORS.textDark, flex: 1 },
  statusBadge:      { borderRadius: RADIUS.badge, paddingHorizontal: 8, paddingVertical: 4 },
  statusText:       { fontSize: 12, fontWeight: '700' },
  cardDoctor:       { fontSize: 13, color: COLORS.textMuted, marginBottom: 3 },
  cardMeta:         { fontSize: 13, color: COLORS.textMuted, marginBottom: 3 },
  cardToken:        { fontSize: 13, color: COLORS.tokenPurple, fontWeight: '600', marginTop: 4 },
  cardActions:      { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn:        { flex: 1, borderWidth: 1.5, borderColor: COLORS.divider, borderRadius: RADIUS.button, paddingVertical: 8, alignItems: 'center' },
  actionBtnDanger:  { borderColor: COLORS.emergencyRed },
  actionBtnText:    { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  bookAgainBtn:     { marginTop: 10, borderWidth: 1.5, borderColor: COLORS.tealGreen, borderRadius: RADIUS.button, paddingVertical: 8, alignItems: 'center' },
  bookAgainText:    { color: COLORS.tealGreen, fontSize: 13, fontWeight: '700' },
  emptyState:       { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji:       { fontSize: 48, marginBottom: 12 },
  emptyTitle:       { fontSize: FONT_SIZE.body, color: COLORS.textMuted, marginBottom: 16 },
  findClinicBtn:    { backgroundColor: COLORS.primaryBlue, borderRadius: RADIUS.button, paddingHorizontal: 24, paddingVertical: 12 },
  findClinicText:   { color: '#fff', fontWeight: '700' },
  newApptBtn:       { margin: 16, marginTop: 20, backgroundColor: COLORS.primaryBlue, borderRadius: RADIUS.button, paddingVertical: 16, alignItems: 'center' },
  newApptText:      { color: '#fff', fontSize: FONT_SIZE.body, fontWeight: '700' },
});
