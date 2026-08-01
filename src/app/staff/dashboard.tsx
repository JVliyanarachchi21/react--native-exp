import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_STAFF_QUEUE } from '@/constants';
import { socketService } from '@/services/socket';

export default function DoctorDashboard() {
  const [sessionActive, setSessionActive] = useState(true);
  const [doctorStatus, setDoctorStatus] = useState<'consulting' | 'break' | 'ended'>('consulting');

  const nowIn = MOCK_STAFF_QUEUE.find(p => p.status === 'in-room');
  const nextUp = MOCK_STAFF_QUEUE.find(p => p.status === 'next');
  const stats = {
    total: MOCK_STAFF_QUEUE.length,
    done: MOCK_STAFF_QUEUE.filter(p => p.status === 'done').length,
    remaining: MOCK_STAFF_QUEUE.filter(p => p.status === 'waiting' || p.status === 'next').length,
    absent: MOCK_STAFF_QUEUE.filter(p => p.status === 'absent').length,
  };

  const handleStatusChange = (status: 'consulting' | 'break' | 'ended') => {
    setDoctorStatus(status);
    
    // Broadcast status change over socket to notify connected patient apps!
    socketService.connect();
    socketService.socket?.emit('doctor_status_change', {
      status,
      doctor: 'Dr. Rohan Perera',
      department: 'Cardiology OPD'
    });

    Alert.alert('Status Updated', `Doctor status set to: ${
      status === 'consulting' ? 'In Consultation 🟢' : status === 'break' ? 'On Break 🟡' : 'Session Ended 🔴'
    }`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>☰</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.docName}>Dr. Rohan Perera</Text>
          <Text style={styles.docSub}>Cardiology OPD · National Hospital</Text>
        </View>
        <TouchableOpacity onPress={() => router.replace('/')}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Doctor Status Switch Selector (Member 4 Checklist) */}
        <View style={styles.statusSwitchRow}>
          {[
            { key: 'consulting', label: '🟢 Consulting', activeBg: COLORS.tealGreen },
            { key: 'break', label: '🟡 On Break', activeBg: COLORS.warningAmber },
            { key: 'ended', label: '🔴 Ended', activeBg: COLORS.emergencyRed }
          ].map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.statusChip,
                doctorStatus === item.key && { backgroundColor: item.activeBg, borderColor: item.activeBg }
              ]}
              onPress={() => handleStatusChange(item.key as any)}
            >
              <Text style={[styles.statusChipText, doctorStatus === item.key && styles.statusChipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {[
            { label: 'Total', value: stats.total, color: COLORS.primaryBlue },
            { label: 'Done', value: stats.done, color: COLORS.successGreen },
            { label: 'Remaining', value: stats.remaining, color: COLORS.warningAmber },
            { label: 'Absent', value: stats.absent, color: COLORS.emergencyRed },
          ].map(s => (
            <View key={s.label} style={[styles.statCard, SHADOW.card]}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Session Toggle */}
        <View style={[styles.sessionCard, SHADOW.card]}>
          <View style={styles.sessionLeft}>
            <View style={[styles.sessionDot, { backgroundColor: sessionActive ? COLORS.successGreen : COLORS.textMuted }]} />
            <View>
              <Text style={styles.sessionStatus}>{sessionActive ? 'Session Active' : 'Session Paused'}</Text>
              <Text style={styles.sessionTime}>Started at 8:00 AM</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.sessionToggle, { backgroundColor: sessionActive ? COLORS.tealGreen : COLORS.textMuted }]}
            onPress={() => setSessionActive(!sessionActive)}
          >
            <Text style={styles.sessionToggleText}>{sessionActive ? 'Pause' : 'Resume'}</Text>
          </TouchableOpacity>
        </View>

        {/* Current Patient */}
        {nowIn && (
          <View style={[styles.currentCard, SHADOW.elevated]}>
            <View style={styles.currentHeader}>
              <Text style={styles.currentLabel}>Now Consulting</Text>
              <Text style={styles.consultTimer}>🕐 12 min 47 sec</Text>
            </View>
            <Text style={styles.currentToken}>#{String(nowIn.token).padStart(3, '0')}</Text>
            <Text style={styles.currentName}>{nowIn.name}</Text>
            <Text style={styles.currentSymptoms}>{nowIn.symptoms}</Text>
            <TouchableOpacity style={styles.doneBtn} onPress={() => router.push('/staff/call-next')}>
              <Text style={styles.doneBtnText}>✅ Mark as Done · Call Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Next Patient */}
        {nextUp && (
          <View style={[styles.nextCard, SHADOW.card]}>
            <Text style={styles.nextLabel}>Up Next</Text>
            <Text style={styles.nextInfo}>#{String(nextUp.token).padStart(3, '0')} · {nextUp.name} · {nextUp.visitType}</Text>
            <Text style={styles.nextSymptoms}>{nextUp.symptoms}</Text>
            <TouchableOpacity style={styles.callBtn} onPress={() => router.push('/staff/call-next')}>
              <Text style={styles.callBtnText}>📢 Call Token #{String(nextUp.token).padStart(3, '0')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Queue List Link */}
        <TouchableOpacity style={[styles.queueListBtn, SHADOW.card]} onPress={() => router.push('/staff/queue-list')}>
          <Text style={styles.queueListText}>📋 View Full Queue — {stats.total} patients today</Text>
          <Text style={styles.queueListArrow}>→</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.appBg },
  topBar:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  backText:         { fontSize: 20, color: COLORS.textDark, width: 40 },
  docName:          { fontSize: FONT_SIZE.cardTitle, fontWeight: '700', color: COLORS.textDark, textAlign: 'center' },
  docSub:           { fontSize: 12, color: COLORS.textMuted, textAlign: 'center' },
  logoutText:       { fontSize: 13, color: COLORS.emergencyRed, fontWeight: '600', width: 50, textAlign: 'right' },
  scroll:           { flex: 1 },
  statusSwitchRow:  { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 16, gap: 8 },
  statusChip:       { flex: 1, paddingVertical: 10, borderRadius: RADIUS.button, backgroundColor: '#fff', borderWidth: 1.5, borderColor: COLORS.divider, alignItems: 'center' },
  statusChipText:   { fontSize: 12, color: COLORS.textMuted, fontWeight: '700' },
  statusChipTextActive: { color: '#fff' },
  statsRow:         { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 16, gap: 8 },
  statCard:         { flex: 1, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 12, alignItems: 'center' },
  statValue:        { fontSize: FONT_SIZE.sectionHead, fontWeight: '800' },
  statLabel:        { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  sessionCard:      { margin: 16, marginBottom: 0, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sessionLeft:      { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sessionDot:       { width: 10, height: 10, borderRadius: 5 },
  sessionStatus:    { fontSize: FONT_SIZE.body, fontWeight: '700', color: COLORS.textDark },
  sessionTime:      { fontSize: 12, color: COLORS.textMuted },
  sessionToggle:    { paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.button },
  sessionToggleText:{ color: '#fff', fontWeight: '700', fontSize: 13 },
  currentCard:      { margin: 16, marginBottom: 0, backgroundColor: COLORS.tealGreen, borderRadius: RADIUS.heroCard, padding: 20 },
  currentHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  currentLabel:     { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600' },
  consultTimer:     { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  currentToken:     { color: '#fff', fontSize: 40, fontWeight: '800' },
  currentName:      { color: '#fff', fontSize: FONT_SIZE.cardTitle, fontWeight: '700' },
  currentSymptoms:  { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontStyle: 'italic', marginTop: 4 },
  doneBtn:          { marginTop: 14, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.button, paddingVertical: 12, alignItems: 'center' },
  doneBtnText:      { color: '#fff', fontWeight: '700', fontSize: FONT_SIZE.body },
  nextCard:         { margin: 16, marginBottom: 0, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16 },
  nextLabel:        { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginBottom: 6 },
  nextInfo:         { fontSize: FONT_SIZE.body, fontWeight: '700', color: COLORS.textDark },
  nextSymptoms:     { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  callBtn:          { marginTop: 12, backgroundColor: COLORS.primaryBlue, borderRadius: RADIUS.button, paddingVertical: 12, alignItems: 'center' },
  callBtnText:      { color: '#fff', fontWeight: '700', fontSize: FONT_SIZE.body },
  queueListBtn:     { margin: 16, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  queueListText:    { fontSize: FONT_SIZE.body, color: COLORS.textDark, fontWeight: '600' },
  queueListArrow:   { fontSize: 18, color: COLORS.primaryBlue, fontWeight: '700' },
});
