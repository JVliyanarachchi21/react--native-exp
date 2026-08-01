import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { queueService } from '@/services/queue.service';
import { socketService } from '@/services/socket';
import type { PatientQueueEntry } from '@/types';

export default function StaffQueueListScreen() {
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<PatientQueueEntry[]>([]);
  const [filter, setFilter] = useState<'all' | 'waiting' | 'done' | 'absent'>('all');

  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const res = await queueService.getStaffQueue('H001', 'D001');
        if (res.success && res.data) {
          setPatients(res.data);
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchQueue();
  }, []);

  const getStatusColor = (status: PatientQueueEntry['status']) => {
    return {
      waiting: COLORS.primaryBlue,
      next: COLORS.warningAmber,
      'in-room': COLORS.tealGreen,
      done: COLORS.textMuted,
      absent: COLORS.emergencyRed,
    }[status];
  };

  const getStatusLabel = (status: PatientQueueEntry['status']) => {
    return {
      waiting: 'Waiting',
      next: 'Up Next',
      'in-room': 'In Room',
      done: 'Served',
      absent: 'Absent',
    }[status];
  };

  const handleFastTrack = (patient: PatientQueueEntry) => {
    Alert.alert(
      '🚨 Confirm Emergency Fast-Track',
      `Move ${patient.name} (Token #${patient.token}) to Position #1? This will immediately bypass other tokens.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Fast-Track',
          style: 'destructive',
          onPress: () => {
            // Update queue list state: Set targeted patient as next
            const updated = patients.map((p) => {
              if (p.token === patient.token) {
                return { ...p, status: 'next' as const, waitMinutes: 0 };
              }
              // Demote other next tokens to waiting to clear slot
              if (p.status === 'next' && p.token !== patient.token) {
                return { ...p, status: 'waiting' as const };
              }
              return p;
            });

            // Move fast-tracked patient to top of list
            const target = updated.find(p => p.token === patient.token)!;
            const rest = updated.filter(p => p.token !== patient.token);
            setPatients([target, ...rest]);

            // Broadcast emergency insert over Socket.io
            socketService.connect();
            socketService.socket?.emit('doctor_call_next', {
              token: patient.token,
              department: 'Cardiology OPD',
              hospitalId: 'H001'
            });

            Alert.alert('Fast-Track Activated', `${patient.name} has been moved to token position #1. Patients notified.`);
          }
        }
      ]
    );
  };

  const filteredPatients = patients.filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'waiting') return p.status === 'waiting' || p.status === 'next' || p.status === 'in-room';
    return p.status === filter;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Patient Queue" showBack={true} />
      
      {/* Filters Segment */}
      <View style={styles.filterRow}>
        {(['all', 'waiting', 'done', 'absent'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={COLORS.primaryBlue} />
        </View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.statsLabel}>Showing {filteredPatients.length} patients</Text>
          
          <View style={styles.list}>
            {filteredPatients.map((p) => {
              const color = getStatusColor(p.status);
              const label = getStatusLabel(p.status);
              const isWaiting = p.status === 'waiting';
              
              return (
                <View key={p.token} style={[styles.card, SHADOW.card]}>
                  <TouchableOpacity
                    style={styles.cardClickable}
                    onPress={() => router.push({
                      pathname: '/staff/patient/[id]',
                      params: {
                        id: String(p.token),
                        name: p.name,
                        visitType: p.visitType,
                        symptoms: p.symptoms,
                        status: p.status,
                      }
                    })}
                  >
                    <View style={styles.cardHeader}>
                      <View style={styles.tokenBadge}>
                        <Text style={styles.tokenText}>Token #{String(p.token).padStart(3, '0')}</Text>
                      </View>
                      <View style={[styles.statusTag, { backgroundColor: color + '15' }]}>
                        <Text style={[styles.statusText, { color }]}>{label}</Text>
                      </View>
                    </View>

                    <Text style={styles.patientName}>{p.name}</Text>
                    <Text style={styles.symptoms} numberOfLines={1}>🩺 {p.symptoms}</Text>

                    <View style={styles.cardFooter}>
                      <Text style={styles.type}>{p.visitType === 'new' ? 'New Consultation' : 'Follow-up Visit'}</Text>
                      {p.status === 'waiting' && <Text style={styles.wait}>Wait: ~{p.waitMinutes} mins</Text>}
                    </View>
                  </TouchableOpacity>

                  {/* Red Fast-Track Button (Member 4 Checklist) */}
                  {isWaiting && (
                    <TouchableOpacity
                      style={styles.fastTrackBtn}
                      onPress={() => handleFastTrack(p)}
                    >
                      <Text style={styles.fastTrackBtnText}>🚨 Fast-Track Emergency to Pos #1</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* Floating Action Call Next */}
      <TouchableOpacity
        style={[styles.fab, SHADOW.elevated]}
        onPress={() => router.push('/staff/call-next')}
      >
        <Text style={styles.fabIcon}>📢</Text>
        <Text style={styles.fabText}>Call Next</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.appBg },
  filterRow:        { flexDirection: 'row', backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 10, gap: 8, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  filterChip:       { flex: 1, height: 36, borderRadius: RADIUS.pill, backgroundColor: COLORS.appBg, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: COLORS.divider },
  filterChipActive: { backgroundColor: COLORS.primaryBlue, borderColor: COLORS.primaryBlue },
  filterText:       { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  filterTextActive: { color: '#FFFFFF' },
  loadingWrap:      { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll:           { flex: 1 },
  scrollContent:    { padding: 16, paddingBottom: 100 },
  statsLabel:       { fontSize: 12, color: COLORS.textMuted, marginBottom: 10, fontWeight: '600' },
  list:             { gap: 12 },
  card:             { backgroundColor: '#FFFFFF', borderRadius: RADIUS.card, padding: 14, borderWidth: 1, borderColor: COLORS.divider },
  cardClickable:    { width: '100%' },
  cardHeader:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tokenBadge:       { backgroundColor: COLORS.appBg, borderRadius: RADIUS.badge, paddingHorizontal: 8, paddingVertical: 4 },
  tokenText:        { fontSize: 11, fontWeight: '800', color: COLORS.textDark },
  statusTag:        { borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 4 },
  statusText:       { fontSize: 11, fontWeight: '800' },
  patientName:      { fontSize: 16, fontWeight: '800', color: COLORS.textDark, marginTop: 4 },
  symptoms:         { fontSize: 13, color: COLORS.textMuted, marginTop: 6, fontWeight: '600' },
  cardFooter:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 10 },
  type:             { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  wait:             { fontSize: 12, color: COLORS.primaryBlue, fontWeight: '700' },
  fastTrackBtn:     { marginTop: 12, height: 38, borderRadius: RADIUS.button, backgroundColor: COLORS.emergencyRed + '10', borderWidth: 1.5, borderColor: COLORS.emergencyRed, alignItems: 'center', justifyContent: 'center' },
  fastTrackBtnText: { color: COLORS.emergencyRed, fontSize: 12, fontWeight: '800' },
  fab:              { position: 'absolute', bottom: 20, right: 20, backgroundColor: COLORS.primaryBlue, borderRadius: RADIUS.pill, paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  fabIcon:          { fontSize: 18 },
  fabText:          { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});