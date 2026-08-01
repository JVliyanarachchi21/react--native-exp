import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator, Dimensions
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_QUEUE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { queueService } from '@/services/queue.service';
import type { QueueEntry } from '@/types';

export default function QueueBoardScreen() {
  const [loading, setLoading] = useState(true);
  const [boardEntries, setBoardEntries] = useState<QueueEntry[]>([]);
  const [tvMode, setTvMode] = useState(false);

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        const res = await queueService.getFullBoard('H001', 'D001');
        if (res.success && res.data) {
          setBoardEntries(res.data);
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, []);

  const getStatusColor = (status: QueueEntry['status']) => {
    return {
      done: COLORS.textMuted,
      'in-room': COLORS.tealGreen,
      next: COLORS.warningAmber,
      waiting: COLORS.primaryBlue,
      absent: COLORS.emergencyRed,
      you: COLORS.tokenPurple,
    }[status];
  };

  const getStatusLabel = (status: QueueEntry['status']) => {
    return {
      done: 'Served',
      'in-room': 'In Room',
      next: 'Next Up',
      waiting: 'Waiting',
      absent: 'Absent',
      you: 'You',
    }[status];
  };

  const inRoomPatients = boardEntries.filter(e => e.status === 'in-room');
  const nextUpPatients = boardEntries.filter(e => e.status === 'next' || e.token === MOCK_QUEUE.nowServing + 1);
  const waitingPatients = boardEntries.filter(e => e.status === 'waiting' || e.status === 'you').slice(0, 8);

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar
        title={tvMode ? 'Lobby TV Board Simulator' : 'Queue Board'}
        showBack={true}
        rightElement={
          <TouchableOpacity style={styles.tvToggle} onPress={() => setTvMode(!tvMode)}>
            <Text style={styles.tvToggleText}>{tvMode ? '📱 Mobile' : '🖥 TV View'}</Text>
          </TouchableOpacity>
        }
      />

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={COLORS.primaryBlue} />
        </View>
      ) : tvMode ? (
        /* --- TV DISPLAY SIMULATOR MODE (Landscape Inspired) --- */
        <ScrollView style={styles.tvContainer} contentContainerStyle={styles.tvContent}>
          <View style={styles.tvHeader}>
            <Text style={styles.tvHospital}>{MOCK_QUEUE.hospital.toUpperCase()}</Text>
            <Text style={styles.tvDept}>LIVE OPD QUEUE STATUS BOARD</Text>
          </View>

          <View style={styles.tvGrid}>
            {/* Column 1: Now Serving */}
            <View style={[styles.tvCol, styles.tvColRoom]}>
              <Text style={styles.tvColTitle}>🟢 NOW CONSULTING</Text>
              <View style={styles.tvServingBox}>
                <Text style={styles.tvRoomNo}>{MOCK_QUEUE.room}</Text>
                <Text style={styles.tvBigToken}>#{String(MOCK_QUEUE.nowServing).padStart(3, '0')}</Text>
                <Text style={styles.tvDocName}>{MOCK_QUEUE.doctor}</Text>
              </View>
            </View>

            {/* Column 2: Next Up */}
            <View style={styles.tvCol}>
              <Text style={[styles.tvColTitle, { color: COLORS.warningAmber }]}>🟠 NEXT UP</Text>
              <View style={styles.tvList}>
                {nextUpPatients.map(p => (
                  <View key={p.token} style={styles.tvRow}>
                    <Text style={styles.tvRowToken}>#{String(p.token).padStart(3, '0')}</Text>
                    <Text style={styles.tvRowSub}>Proceed to room lobby</Text>
                  </View>
                ))}
                <View style={styles.tvRow}>
                  <Text style={styles.tvRowToken}>#{String(MOCK_QUEUE.token).padStart(3, '0')}</Text>
                  <Text style={[styles.tvRowSub, { color: COLORS.tokenPurple, fontWeight: '700' }]}>You (Cardiology)</Text>
                </View>
              </View>
            </View>

            {/* Column 3: Delayed / Notice Board */}
            <View style={styles.tvCol}>
              <Text style={[styles.tvColTitle, { color: COLORS.emergencyRed }]}>🚨 LIVE DELAY NOTICES</Text>
              <View style={styles.noticeBox}>
                <Text style={styles.noticeHead}>⚠️ CARDIOLOGY SESSION DELAY</Text>
                <Text style={styles.noticeBody}>
                  Cardiology OPD is running 15 minutes behind schedule due to emergency cases. Next tokens please wait in the lobby.
                </Text>
                <Text style={styles.noticeTime}>Updated: Just now</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      ) : (
        /* --- STANDARD MOBILE LIST MODE --- */
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Legend */}
          <View style={styles.legend}>
            <View style={styles.legendGrid}>
              {[
                { label: 'In Room', color: COLORS.tealGreen },
                { label: 'Next Up', color: COLORS.warningAmber },
                { label: 'Waiting', color: COLORS.primaryBlue },
                { label: 'You', color: COLORS.tokenPurple },
                { label: 'Served', color: COLORS.textMuted },
                { label: 'Absent', color: COLORS.emergencyRed },
              ].map((item) => (
                <View key={item.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text style={styles.legendText}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.summaryCard, SHADOW.card]}>
            <Text style={styles.summaryTitle}>Live Overview</Text>
            <View style={styles.summaryStats}>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>#{String(MOCK_QUEUE.nowServing).padStart(3, '0')}</Text>
                <Text style={styles.statLabel}>Now Serving</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={[styles.statVal, { color: COLORS.tokenPurple }]}>#{String(MOCK_QUEUE.token).padStart(3, '0')}</Text>
                <Text style={styles.statLabel}>Your Token</Text>
              </View>
            </View>
          </View>

          <View style={styles.grid}>
            {boardEntries.map((item) => {
              const color = getStatusColor(item.status);
              const label = getStatusLabel(item.status);
              const isYou = item.status === 'you';

              return (
                <View
                  key={item.token}
                  style={[
                    styles.tokenCard,
                    isYou && styles.tokenCardYou,
                    { borderLeftColor: color },
                    SHADOW.card,
                  ]}
                >
                  <View style={styles.cardLeft}>
                    <Text style={[styles.tokenNum, isYou && styles.tokenNumYou]}>
                      #{String(item.token).padStart(3, '0')}
                    </Text>
                    <Text style={styles.typeText}>{item.visitType === 'new' ? 'New' : 'Follow-up'}</Text>
                  </View>

                  <View style={styles.cardRight}>
                    <View style={[styles.statusTag, { backgroundColor: color + '15' }]}>
                      <Text style={[styles.statusText, { color }]}>{label}</Text>
                    </View>
                    {item.waitMinutes !== undefined && (
                      <Text style={styles.waitText}>~{item.waitMinutes} mins</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  tvToggle: {
    backgroundColor: COLORS.primaryBlue,
    borderRadius: RADIUS.badge,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tvToggleText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  legend: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    marginBottom: 16,
    borderRadius: RADIUS.card,
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 16,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
    textAlign: 'center',
    marginBottom: 12,
  },
  summaryStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statVal: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.tealGreen,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.divider,
  },
  grid: {
    gap: 10,
  },
  tokenCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  tokenCardYou: {
    backgroundColor: COLORS.tokenPurple + '05',
    borderWidth: 1.5,
    borderColor: COLORS.tokenPurple,
  },
  cardLeft: {
    gap: 2,
  },
  tokenNum: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  tokenNumYou: {
    color: COLORS.tokenPurple,
  },
  typeText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  cardRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  waitText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },

  // TV mode styles
  tvContainer: {
    flex: 1,
    backgroundColor: '#0D1B2A',
  },
  tvContent: {
    padding: 24,
  },
  tvHeader: {
    alignItems: 'center',
    marginBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: '#1E293B',
    paddingBottom: 16,
  },
  tvHospital: {
    color: COLORS.primaryLight,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 2,
  },
  tvDept: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 4,
  },
  tvGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  tvCol: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: RADIUS.card,
    padding: 16,
    minHeight: 300,
  },
  tvColRoom: {
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: COLORS.tealGreen,
  },
  tvColTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.tealGreen,
    letterSpacing: 1,
    marginBottom: 16,
    textAlign: 'center',
  },
  tvServingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: 8,
  },
  tvRoomNo: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontWeight: '700',
  },
  tvBigToken: {
    color: '#fff',
    fontSize: 56,
    fontWeight: '900',
    letterSpacing: 2,
  },
  tvDocName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  tvList: {
    gap: 12,
  },
  tvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#334155',
    padding: 12,
    borderRadius: RADIUS.button,
  },
  tvRowToken: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
  tvRowSub: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  noticeBox: {
    backgroundColor: '#7F1D1D',
    borderRadius: RADIUS.button,
    padding: 14,
    flex: 1,
  },
  noticeHead: {
    color: '#F87171',
    fontWeight: '900',
    fontSize: 13,
  },
  noticeBody: {
    color: '#FECACA',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  noticeTime: {
    color: '#FCA5A5',
    fontSize: 10,
    marginTop: 12,
    fontStyle: 'italic',
  },
});