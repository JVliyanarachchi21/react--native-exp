import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Animated, Clipboard, Alert, Linking
} from 'react-native';
import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useQueueStore } from '@/store/useQueueStore';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { socketService } from '@/services/socket';
import { locationService } from '@/services/location';

export default function QueueScreen() {
  const {
    token, nowServing, peopleAhead, estWaitMinutes, status,
    department, hospital, room, doctor, startTimer, stopTimer, setNowServing
  } = useQueueStore();

  const [selectedLang, setSelectedLang] = useState<'EN' | 'SI' | 'TA'>('EN');
  const [showMap, setShowMap] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [onSite, setOnSite] = useState(false);
  const [distanceText, setDistanceText] = useState('Checking distance...');
  const [showOfflineBackup, setShowOfflineBackup] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0.8)).current;

  // Real WebSockets sync
  useEffect(() => {
    startTimer();
    socketService.connect();

    // Listen for server broadcasts
    socketService.onQueueUpdate((data) => {
      if (data.department === department) {
        setNowServing(data.nowServing);
        
        // Trigger haptics and speak turn if called
        if (data.nowServing === token) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          speakTurnAnnouncement();
        }
      }
    });

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulse.start();

    // Query actual GPS location
    handleLocationCheck();

    return () => {
      pulse.stop();
      stopTimer();
      socketService.disconnect();
    };
  }, [token]);

  // Update Progress Bar
  useEffect(() => {
    const progress = token > 0 ? Math.max(0.05, (token - peopleAhead) / token) : 1;
    Animated.timing(progressAnim, { toValue: progress, duration: 600, useNativeDriver: false }).start();
  }, [peopleAhead]);

  const speakTurnAnnouncement = () => {
    let msg = `Nimal, it is your turn now. Please proceed to Cardiology OPD, Room 3 immediately.`;
    Speech.speak(msg, { language: 'en-US', rate: 0.8 });
  };

  const playVoiceAnnouncement = async () => {
    if (isPlaying) {
      Speech.stop();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    let text = '';
    let languageCode = 'en-US';

    if (selectedLang === 'EN') {
      text = `Token number ${token}. Please proceed to ${department}, ${room} immediately.`;
      languageCode = 'en-US';
    } else if (selectedLang === 'SI') {
      text = `ටෝකන් අංක ${token}. කරුණාකර ${room} කාඩියොලොජි අංශය වෙත වහාම පැමිණෙන්න.`;
      languageCode = 'si-LK';
    } else if (selectedLang === 'TA') {
      text = `டோக்கன் எண் ${token}. தயவுசெய்து கார்டியாலஜி அறை ${room.replace(/[^0-9]/g, '')} இற்கு உடனடியாக செல்லவும்.`;
      languageCode = 'ta-LK';
    }

    Speech.speak(text, {
      language: languageCode,
      pitch: 1.0,
      rate: 0.85,
      onDone: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const handleLocationCheck = async () => {
    setDistanceText('Locating GPS...');
    const res = await locationService.checkArrivalStatus();
    if (res.success) {
      setOnSite(res.onSite);
      if (res.onSite) {
        setDistanceText('Arrived: Within hospital area (<= 100m)');
      } else {
        const km = (res.distance / 1000).toFixed(1);
        setDistanceText(`You are ${km} km away from hospital`);
      }
    } else {
      setDistanceText(res.error || 'Location unavailable');
    }
  };

  const handleDialUssd = () => {
    const codeStr = `*120*${token}*3#`;
    Clipboard.setString(codeStr);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      'USSD Code Copied',
      `USSD Dial string: "${codeStr}" has been copied to your clipboard.\nDial this offline to query OPD status.`,
      [{ text: 'OK' }]
    );
  };

  const handleSendSms = () => {
    const smsContent = `Q ${token}`;
    const smsNumber = '1919';
    Linking.openURL(`sms:${smsNumber}?body=${encodeURIComponent(smsContent)}`);
  };

  // Gradient selection based on status
  const gradientColors: readonly [string, string] = status === 'your-turn' 
    ? [COLORS.emergencyRed, COLORS.emergencyLight]
    : status === 'approaching' 
      ? [COLORS.warningAmber, COLORS.warningLight]
      : [COLORS.tokenPurple, COLORS.tokenMagenta];

  const heroColor = status === 'your-turn' 
    ? COLORS.emergencyRed 
    : status === 'approaching' 
      ? COLORS.warningAmber 
      : COLORS.tokenPurple;

  const statusLabel = status === 'your-turn' ? '🚨 It\'s Your Turn NOW!'
    : status === 'approaching' ? '⚠️ Heading Your Way!'
    : 'Your Token';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Live Queue</Text>
        <View style={styles.liveDot}>
          <View style={styles.liveDotCircle} />
          <Text style={styles.liveText}>Live</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Token Hero Card - Upgraded with Gradient + physical ticket cuts */}
        <View style={[styles.ticketContainer, SHADOW.token]}>
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tokenHero}
          >
            {/* Coupon Cuts */}
            <View style={[styles.ticketCut, styles.cutLeft]} />
            <View style={[styles.ticketCut, styles.cutRight]} />

            <Text style={styles.tokenLabel}>{statusLabel}</Text>
            <Text style={styles.tokenNumber}>#{String(token).padStart(3, '0')}</Text>
            <Text style={styles.tokenSub}>{department} · {doctor}</Text>
            <Text style={styles.ticketRoom}>🚪 {room}</Text>
          </LinearGradient>
        </View>

        {/* Real GPS Location Card */}
        <View style={[styles.infoCard, SHADOW.card]}>
          <View style={styles.gpsHeader}>
            <Text style={styles.cardHeader}>📍 GPS Location Check-in</Text>
            <View style={[styles.gpsBadge, { backgroundColor: onSite ? COLORS.tealGreen + '15' : COLORS.divider }]}>
              <Text style={[styles.gpsBadgeText, { color: onSite ? COLORS.tealGreen : COLORS.textMuted }]}>
                {onSite ? 'ON-SITE' : 'VIRTUAL'}
              </Text>
            </View>
          </View>
          <Text style={styles.cardSub}>{distanceText}</Text>
          
          <TouchableOpacity style={styles.gpsSimBtn} onPress={handleLocationCheck}>
            <Text style={styles.gpsSimText}>🔄 Refresh GPS Coordinates</Text>
          </TouchableOpacity>
        </View>

        {/* Live Info Card */}
        <View style={[styles.infoCard, SHADOW.card]}>
          {[
            { label: 'Now Serving', value: `#${String(nowServing).padStart(3, '0')}`, color: COLORS.tealGreen },
            { label: 'People Ahead', value: String(peopleAhead), color: COLORS.textDark },
            { label: 'Est. Wait Time', value: `~${estWaitMinutes} minutes`, color: COLORS.textDark },
          ].map((row, i) => (
            <View key={i} style={[styles.infoRow, i > 0 && styles.infoRowBorder]}>
              <Text style={styles.infoLabel}>{row.label}</Text>
              <Text style={[styles.infoValue, { color: row.color }]}>{row.value}</Text>
            </View>
          ))}

          {/* Progress Bar */}
          <View style={styles.progressWrap}>
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>Queue Progress</Text>
              <Text style={styles.progressPct}>
                {Math.round((token > 0 ? Math.max(0.05, (token - peopleAhead) / token) : 1) * 100)}%
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, {
                width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                backgroundColor: heroColor,
              }]} />
            </View>
          </View>

          <TouchableOpacity onPress={() => router.push('/queue/board')}>
            <Text style={styles.viewBoardLink}>View Full Queue Board →</Text>
          </TouchableOpacity>
        </View>

        {/* Offline USSD / SMS backup tracking */}
        <View style={[styles.infoCard, SHADOW.card]}>
          <TouchableOpacity style={styles.offlineHeader} onPress={() => setShowOfflineBackup(!showOfflineBackup)}>
            <Text style={styles.cardHeader}>📶 Data Connectivity Fallback</Text>
            <Text style={styles.offlineArrow}>{showOfflineBackup ? '▲' : '▼'}</Text>
          </TouchableOpacity>
          <Text style={styles.cardSub}>Query queue position completely offline without mobile data.</Text>
          
          {showOfflineBackup && (
            <View style={styles.offlineBox}>
              <Text style={styles.offlineInfo}>
                In Sri Lankan hospitals, network data can be spotty. Tap below to Dial USSD codes or SMS query strings offline.
              </Text>
              <View style={styles.offlineActions}>
                <TouchableOpacity style={styles.offlineBtn} onPress={handleDialUssd}>
                  <Text style={styles.offlineBtnText}>📞 Copy USSD Code</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.offlineBtn} onPress={handleSendSms}>
                  <Text style={styles.offlineBtnText}>💬 Send Query SMS</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Doctor consult pace monitor */}
        <View style={[styles.infoCard, SHADOW.card]}>
          <Text style={styles.cardHeader}>Consultation Pace Analytics</Text>
          <View style={styles.paceRow}>
            <View style={styles.paceItem}>
              <Text style={styles.paceVal}>4.2 min</Text>
              <Text style={styles.paceLabel}>Avg. Consulting Time</Text>
            </View>
            <View style={styles.paceDivider} />
            <View style={styles.paceItem}>
              <Text style={[styles.paceVal, { color: COLORS.tealGreen }]}>On Time</Text>
              <Text style={styles.paceLabel}>OPD Session Status</Text>
            </View>
          </View>
          <View style={styles.timeline}>
            <Text style={styles.timelineTitle}>Session Timeline</Text>
            {[
              { time: '08:45 AM', text: 'Token #041 served (Follow-up checkup)' },
              { time: '08:50 AM', text: 'Token #042 served (BP check)' },
              { time: '08:55 AM', text: 'Token #043 entered Room 3' },
            ].map((t, idx) => (
              <View key={idx} style={styles.timelineRow}>
                <Text style={styles.timelineTime}>{t.time}</Text>
                <View style={styles.timelineDot} />
                <Text style={styles.timelineText}>{t.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Multilingual Speech Callout */}
        <View style={[styles.infoCard, SHADOW.card]}>
          <Text style={styles.cardHeader}>Multilingual Voice Announcements</Text>
          <Text style={styles.cardSub}>Hear audio callouts in your native language:</Text>
          <View style={styles.langSelectorRow}>
            {(['EN', 'SI', 'TA'] as const).map((l) => (
              <TouchableOpacity
                key={l}
                style={[styles.langChip, selectedLang === l && styles.langChipActive]}
                onPress={() => setSelectedLang(l)}
              >
                <Text style={[styles.langChipText, selectedLang === l && styles.langChipTextActive]}>
                  {l === 'EN' ? 'English' : l === 'SI' ? 'සිංහල' : 'தமிழ்'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={[styles.voiceBtn, isPlaying && styles.voiceBtnPlaying]} onPress={playVoiceAnnouncement}>
            <Text style={styles.voiceBtnText}>{isPlaying ? '⏹ Stop Voice Callout' : '🔊 Test Voice Callout'}</Text>
          </TouchableOpacity>
        </View>

        {/* Indoor Navigation map */}
        <View style={[styles.infoCard, SHADOW.card]}>
          <Text style={styles.cardHeader}>Hospital Indoor Navigator</Text>
          <Text style={styles.cardSub}>Find your way from the entrance to Room 3:</Text>
          
          <TouchableOpacity style={styles.mapToggle} onPress={() => setShowMap(!showMap)}>
            <Text style={styles.mapToggleText}>{showMap ? 'Hide Schematic Map ▲' : 'Show Schematic Map ▼'}</Text>
          </TouchableOpacity>

          {showMap && (
            <View style={styles.mapContainer}>
              <View style={styles.svgMapPlaceholder}>
                <View style={styles.mapLobby}><Text style={styles.mapLabel}>Main Lobby</Text></View>
                <View style={styles.mapPath} />
                <View style={[styles.mapRoom, styles.mapRoomActive]}>
                  <Text style={styles.mapLabelActive}>Room 3 (OPD)</Text>
                </View>
                <View style={styles.mapUserPin}>
                  <Text style={styles.pinText}>📍 You</Text>
                </View>
              </View>
              <View style={styles.directionsList}>
                <Text style={styles.dirStep}>1. Enter main OPD door & turn left.</Text>
                <Text style={styles.dirStep}>2. Proceed past the registration counter.</Text>
                <Text style={styles.dirStep}>3. Cardiology Room 3 is the second door on your right.</Text>
              </View>
            </View>
          )}
        </View>

        {status === 'your-turn' && (
          <TouchableOpacity style={styles.yourTurnCTA}>
            <Text style={styles.yourTurnCTAText}>✅ I'm Heading There Now</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* SOS Button */}
      <TouchableOpacity style={styles.sosWrap} onPress={() => router.push('/sos')}>
        <Animated.View style={[styles.sosPulse, { transform: [{ scale: pulseAnim }] }]} />
        <View style={styles.sosBtn}>
          <Text style={styles.sosIcon}>🆘</Text>
        </View>
        <Text style={styles.sosLabel}>SOS</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.appBg },
  topBar:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  topTitle:         { fontSize: FONT_SIZE.screenTitle, fontWeight: '700', color: COLORS.textDark, letterSpacing: -0.5 },
  liveDot:          { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDotCircle:    { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.tealGreen },
  liveText:         { fontSize: 12, color: COLORS.tealGreen, fontWeight: '600' },
  scroll:           { flex: 1 },
  ticketContainer:  { margin: 16, borderRadius: RADIUS.heroCard, overflow: 'hidden', position: 'relative' },
  tokenHero:        { padding: 24, alignItems: 'center', position: 'relative' },
  ticketCut:        { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.appBg },
  cutLeft:          { left: -12, top: '50%', marginTop: -12 },
  cutRight:         { right: -12, top: '50%', marginTop: -12 },
  tokenLabel:       { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  tokenNumber:      { color: '#fff', fontSize: FONT_SIZE.token, fontWeight: '900', marginVertical: 4, letterSpacing: 2 },
  tokenSub:         { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600' },
  ticketRoom:       { color: '#fff', fontSize: 14, fontWeight: '800', marginTop: 12, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: RADIUS.badge },
  infoCard:         { marginHorizontal: 16, marginBottom: 12, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 18, borderWidth: 1, borderColor: COLORS.divider },
  cardHeader:       { fontSize: 15, fontWeight: '800', color: COLORS.textDark, letterSpacing: -0.3 },
  cardSub:          { fontSize: 12, color: COLORS.textMuted, marginTop: 2, marginBottom: 12, lineHeight: 18 },
  infoRow:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  infoRowBorder:    { borderTopWidth: 1, borderTopColor: COLORS.divider },
  infoLabel:        { fontSize: FONT_SIZE.body, color: COLORS.textMuted, fontWeight: '600' },
  infoValue:        { fontSize: FONT_SIZE.sectionHead, fontWeight: '800' },
  progressWrap:     { marginTop: 12 },
  progressRow:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabel:    { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  progressPct:      { fontSize: 13, color: COLORS.primaryBlue, fontWeight: '700' },
  progressTrack:    { height: 8, backgroundColor: COLORS.appBg, borderRadius: RADIUS.pill, overflow: 'hidden' },
  progressFill:     { height: 8, borderRadius: RADIUS.pill },
  viewBoardLink:    { textAlign: 'center', color: COLORS.primaryBlue, fontSize: 13, fontWeight: '700', marginTop: 14 },
  
  // GPS Geofence Styles
  gpsHeader:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gpsBadge:         { paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.badge },
  gpsBadgeText:     { fontSize: 10, fontWeight: '800' },
  gpsSimBtn:        { height: 44, borderRadius: RADIUS.button, borderWidth: 1.5, borderColor: COLORS.primaryBlue, alignItems: 'center', justifyContent: 'center', marginTop: 8, backgroundColor: COLORS.appBg },
  gpsSimText:       { color: COLORS.primaryBlue, fontSize: 13, fontWeight: '800' },

  // Offline USSD Box
  offlineHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  offlineArrow:     { fontSize: 14, color: COLORS.textMuted, fontWeight: '700' },
  offlineBox:       { marginTop: 10, borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 12 },
  offlineInfo:      { fontSize: 12, color: COLORS.textMuted, lineHeight: 18, fontWeight: '500' },
  offlineActions:   { flexDirection: 'row', gap: 8, marginTop: 12 },
  offlineBtn:       { flex: 1, height: 44, borderRadius: RADIUS.button, backgroundColor: COLORS.appBg, borderWidth: 1.5, borderColor: COLORS.divider, alignItems: 'center', justifyContent: 'center' },
  offlineBtnText:   { fontSize: 11, fontWeight: '700', color: COLORS.textDark },

  // Pace monitor styles
  paceRow:          { flexDirection: 'row', marginVertical: 10, justifyContent: 'space-around', alignItems: 'center' },
  paceItem:         { alignItems: 'center' },
  paceVal:          { fontSize: 18, fontWeight: '800', color: COLORS.textDark },
  paceLabel:        { fontSize: 11, color: COLORS.textMuted, marginTop: 2, fontWeight: '600' },
  paceDivider:      { width: 1, height: 30, backgroundColor: COLORS.divider },
  timeline:         { marginTop: 12, borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 12 },
  timelineTitle:    { fontSize: 13, fontWeight: '800', color: COLORS.textDark, marginBottom: 8 },
  timelineRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 10 },
  timelineTime:     { fontSize: 11, color: COLORS.textMuted, width: 60, fontWeight: '600' },
  timelineDot:      { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.divider },
  timelineText:     { fontSize: 12, color: COLORS.textDark, flex: 1, fontWeight: '500' },

  // Lang & Speech Callout
  langSelectorRow:  { flexDirection: 'row', gap: 6, marginBottom: 12 },
  langChip:         { flex: 1, paddingVertical: 8, borderRadius: RADIUS.button, backgroundColor: COLORS.appBg, alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.divider },
  langChipActive:   { backgroundColor: COLORS.primaryBlue, borderColor: COLORS.primaryBlue },
  langChipText:     { fontSize: 12, color: COLORS.textMuted, fontWeight: '700' },
  langChipTextActive:{ color: '#fff' },
  voiceBtn:         { height: 44, borderRadius: RADIUS.button, backgroundColor: COLORS.primaryBlue, alignItems: 'center', justifyContent: 'center' },
  voiceBtnPlaying:  { backgroundColor: COLORS.emergencyRed },
  voiceBtnText:     { color: '#fff', fontWeight: '800', fontSize: 13 },

  // Navigation Map styles
  mapToggle:        { paddingVertical: 6, alignSelf: 'flex-start' },
  mapToggleText:    { color: COLORS.primaryBlue, fontSize: 13, fontWeight: '700' },
  mapContainer:     { marginTop: 12 },
  svgMapPlaceholder:{ height: 130, backgroundColor: COLORS.appBg, borderRadius: RADIUS.card, padding: 12, position: 'relative', overflow: 'hidden', borderWidth: 1, borderColor: COLORS.divider },
  mapLobby:         { position: 'absolute', left: 16, top: 16, width: 80, height: 40, backgroundColor: '#fff', borderWidth: 1.5, borderColor: COLORS.divider, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  mapRoom:          { position: 'absolute', right: 16, bottom: 16, width: 100, height: 40, backgroundColor: '#fff', borderWidth: 1.5, borderColor: COLORS.divider, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  mapRoomActive:    { borderColor: COLORS.tealGreen, backgroundColor: COLORS.tealGreen + '10' },
  mapLabel:         { fontSize: 10, color: COLORS.textMuted, fontWeight: '700' },
  mapLabelActive:   { fontSize: 10, color: COLORS.tealGreen, fontWeight: '700' },
  mapPath:          { position: 'absolute', left: 56, top: 36, right: 66, bottom: 36, borderWidth: 2, borderColor: COLORS.warningAmber, borderStyle: 'dashed' },
  mapUserPin:       { position: 'absolute', left: 32, top: 44 },
  pinText:          { fontSize: 12, fontWeight: '800' },
  directionsList:   { marginTop: 12, gap: 4 },
  dirStep:          { fontSize: 12, color: COLORS.textDark, lineHeight: 16, fontWeight: '500' },

  yourTurnCTA:      { margin: 16, backgroundColor: COLORS.emergencyRed, borderRadius: RADIUS.button, paddingVertical: 16, alignItems: 'center' },
  yourTurnCTAText:  { color: '#fff', fontSize: FONT_SIZE.body, fontWeight: '700' },
  sosWrap:          { position: 'absolute', bottom: 20, right: 20, alignItems: 'center', zIndex: 100 },
  sosPulse:         { position: 'absolute', width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(230,57,70,0.25)' },
  sosBtn:           { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.emergencyRed, alignItems: 'center', justifyContent: 'center' },
  sosIcon:          { fontSize: 24 },
  sosLabel:         { color: COLORS.emergencyRed, fontSize: 11, fontWeight: '700', marginTop: 2 },
});
