import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Animated, Share } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { useAuthStore } from '@/store/useAuthStore';

export default function TokenScreen() {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const params = useLocalSearchParams();
  const { patient } = useAuthStore();

  const token = (params.token as string) || '047';
  const hospitalName = (params.hospitalName as string) || 'National Hospital, Colombo';
  const departmentName = (params.departmentName as string) || 'Cardiology OPD';
  const doctorName = (params.doctorName as string) || 'Dr. Rohan Perera';
  const room = (params.room as string) || 'Room 3';
  const date = (params.date as string) || '2026-07-30';
  const time = (params.time as string) || '08:00 AM';
  const transactionRef = (params.transactionRef as string) || 'TXN_TEST123456';
  
  const patientName = patient ? patient.name.split(' ')[0] : 'Patient';

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleShare = async () => {
    await Share.share({
      message: `MediQ Token Pass\nToken #${String(token).padStart(3, '0')}\n${hospitalName}\n${departmentName} · ${room}\n${doctorName}\n${date} · ${time}\nReceipt: ${transactionRef}`,
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Token Pass Generated" showBack={false} />

      <View style={styles.content}>
        <Text style={styles.congrats}>You're all set, {patientName}! 🎉</Text>
        <Text style={styles.subtext}>Your digital token has been paid and registered in the database.</Text>

        {/* Token Card - Physical notched ticket pass */}
        <Animated.View style={[styles.ticketContainer, SHADOW.token, { transform: [{ scale: scaleAnim }] }]}>
          <LinearGradient
            colors={[COLORS.tokenPurple, COLORS.tokenMagenta]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tokenCard}
          >
            {/* Ticket Notches */}
            <View style={[styles.ticketCut, styles.cutLeft]} />
            <View style={[styles.ticketCut, styles.cutRight]} />

            <View style={styles.tokenCardHeader}>
              <Text style={styles.tokenCardLogo}>MediQ</Text>
              <Text style={styles.tokenPassLabel}>TOKEN PASS</Text>
            </View>
            <View style={styles.tokenDivider} />

            <Text style={styles.tokenNumber}>#{String(token).padStart(3, '0')}</Text>

            <View style={styles.tokenDivider} />
            <View style={styles.tokenDetails}>
              <Text style={styles.tokenDetailRow}>🏥 {hospitalName}</Text>
              <Text style={styles.tokenDetailRow}>🏛 {departmentName} · {room}</Text>
              <Text style={styles.tokenDetailRow}>👨‍⚕️ {doctorName}</Text>
              <Text style={styles.tokenDetailRow}>📅 {date} · {time}</Text>
              <Text style={styles.tokenDetailRef}>💳 Ref: {transactionRef}</Text>
            </View>
            <View style={styles.tokenDivider} />

            <View style={styles.tokenFooter}>
              <Text style={styles.tokenFooterText}>⏱ ~18 mins est. wait</Text>
              <View style={styles.qrPlaceholder}>
                <Text style={styles.qrText}>QR</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        <Animated.View style={[styles.actionRow, { opacity: fadeAnim }]}>
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
            <Text style={styles.shareBtnText}>📤 Share Pass</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.homeBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.homeBtnText}>Go to Dashboard</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.appBg },
  content:          { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },
  congrats:         { fontSize: FONT_SIZE.sectionHead, fontWeight: '800', color: COLORS.textDark, textAlign: 'center', marginBottom: 8 },
  subtext:          { fontSize: FONT_SIZE.body, color: COLORS.textMuted, textAlign: 'center', marginBottom: 32, paddingHorizontal: 10, lineHeight: 22 },
  ticketContainer:  { width: '100%', position: 'relative' },
  tokenCard:        { borderRadius: RADIUS.heroCard, padding: 24, position: 'relative', overflow: 'hidden' },
  ticketCut:        { position: 'absolute', width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.appBg, top: '48%', marginTop: -10 },
  cutLeft:          { left: -10 },
  cutRight:         { right: -10 },
  tokenCardHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tokenCardLogo:    { fontSize: 18, fontWeight: '800', color: '#fff' },
  tokenPassLabel:   { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.7)', letterSpacing: 1 },
  tokenDivider:     { height: 1, borderStyle: 'dashed', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 1, marginVertical: 14 },
  tokenNumber:      { fontSize: 56, fontWeight: '800', color: '#fff', textAlign: 'center', letterSpacing: -1 },
  tokenDetails:     { gap: 8 },
  tokenDetailRow:   { fontSize: 13, color: '#fff', fontWeight: '600' },
  tokenDetailRef:   { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontStyle: 'italic', marginTop: 4 },
  tokenFooter:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tokenFooterText:  { color: '#fff', fontSize: 14, fontWeight: '700' },
  qrPlaceholder:    { width: 48, height: 48, backgroundColor: '#fff', borderRadius: RADIUS.badge, alignItems: 'center', justifyContent: 'center' },
  qrText:           { fontSize: 11, fontWeight: '800', color: COLORS.primaryBlue },
  actionRow:        { flexDirection: 'row', gap: 12, marginTop: 40, width: '100%' },
  shareBtn:         { flex: 1, height: 50, borderColor: COLORS.divider, borderRadius: RADIUS.button, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  shareBtnText:     { color: COLORS.textDark, fontWeight: '700', fontSize: 14 },
  homeBtn:          { flex: 1.2, height: 50, backgroundColor: COLORS.primaryBlue, borderRadius: RADIUS.button, alignItems: 'center', justifyContent: 'center' },
  homeBtnText:      { color: '#fff', fontWeight: '700', fontSize: 14 },
});
