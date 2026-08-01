import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { bookingService } from '@/services/booking.service';
import type { Hospital } from '@/types';

const statusColor = (s: 'clear' | 'moderate' | 'busy') =>
  ({ clear: COLORS.tealGreen, moderate: COLORS.warningAmber, busy: COLORS.emergencyRed }[s]);

export default function ClinicSearchScreen() {
  const [query, setQuery] = useState('');
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('🌍 All');
  
  const chips = ['🌍 All', '📍 Nearby', '🟢 Short Wait', '❤️ Cardiology', '👁 Eye', '👂 ENT'];

  // Query SQLite database on search text changes
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      handleSearch(query);
    }, 300); // 300ms debounce delay

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSearch = async (text: string) => {
    setLoading(true);
    const res = await bookingService.searchHospitals(text);
    if (res.success) {
      setHospitals(res.data);
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Find a Clinic</Text>
        <TouchableOpacity style={styles.langPill}><Text style={styles.langText}>EN</Text></TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Search Bar - Real Interactive TextInput */}
        <View style={[styles.searchBar, SHADOW.card]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search hospital or department..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
            autoFocus={true}
          />
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.primaryBlue} />
          ) : (
            query ? (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.micIcon}>🎤</Text>
            )
          )}
        </View>

        {/* Filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {chips.map(c => (
            <TouchableOpacity key={c} style={[styles.chip, filter === c && styles.chipActive]} onPress={() => setFilter(c)}>
              <Text style={[styles.chipText, filter === c && styles.chipTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Results */}
        {hospitals.length > 0 ? (
          hospitals.map(h => (
            <TouchableOpacity
              key={h.id}
              style={[styles.card, SHADOW.card]}
              onPress={() => router.push({ pathname: '/clinic/[id]', params: { id: h.id } })}
              activeOpacity={0.9}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.hosName}>{h.name}</Text>
                <View style={styles.govtBadge}><Text style={styles.govtBadgeText}>Govt</Text></View>
              </View>
              <Text style={styles.address}>📍 {h.address}</Text>
              <Text style={styles.hours}>🕐 {h.opdHours}</Text>

              <View style={styles.deptStatus}>
                {h.departments.map(d => (
                  <View key={d.id} style={[styles.deptPill, { backgroundColor: statusColor(d.waitStatus) + '15' }]}>
                    <View style={[styles.deptDot, { backgroundColor: statusColor(d.waitStatus) }]} />
                    <Text style={styles.deptPillText}>{d.icon} {d.name.split(' ')[0]}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.updated}>Updated 1 min ago</Text>

              <TouchableOpacity style={styles.viewBtn} onPress={() => router.push({ pathname: '/clinic/[id]', params: { id: h.id } })}>
                <Text style={styles.viewBtnText}>View Details →</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        ) : (
          !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🏥</Text>
              <Text style={styles.emptyTitle}>No Clinics Found</Text>
              <Text style={styles.emptyDesc}>Try searching for "Colombo" or "Ragama"</Text>
            </View>
          )
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: COLORS.appBg },
  topBar:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  back:           { color: COLORS.primaryBlue, fontSize: FONT_SIZE.body, fontWeight: '700', width: 60 },
  topTitle:       { fontSize: FONT_SIZE.screenTitle, fontWeight: '700', color: COLORS.textDark, letterSpacing: -0.5 },
  langPill:       { backgroundColor: COLORS.appBg, borderRadius: RADIUS.pill, paddingHorizontal: 12, paddingVertical: 5, width: 40, alignItems: 'center' },
  langText:       { fontSize: 12, color: COLORS.primaryBlue, fontWeight: '700' },
  scroll:         { flex: 1 },
  searchBar:      { margin: 16, backgroundColor: '#fff', borderRadius: RADIUS.card, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, height: 52, gap: 10, borderWidth: 1, borderColor: COLORS.divider },
  searchIcon:     { fontSize: 18 },
  searchInput:    { flex: 1, fontSize: FONT_SIZE.body, color: COLORS.textDark, height: '100%' },
  clearIcon:      { fontSize: 18, color: COLORS.textMuted, paddingHorizontal: 6 },
  micIcon:        { fontSize: 18 },
  filterRow:      { paddingHorizontal: 16, gap: 8, paddingBottom: 4 },
  chip:           { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.pill, backgroundColor: '#fff', borderWidth: 1.5, borderColor: COLORS.divider },
  chipActive:     { backgroundColor: COLORS.primaryBlue, borderColor: COLORS.primaryBlue },
  chipText:       { fontSize: 13, color: COLORS.textMuted, fontWeight: '700' },
  chipTextActive: { color: '#fff' },
  card:           { margin: 16, marginBottom: 0, backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 16, borderWidth: 1, borderColor: COLORS.divider },
  cardHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  hosName:        { fontSize: FONT_SIZE.cardTitle, fontWeight: '800', color: COLORS.textDark, flex: 1, letterSpacing: -0.3 },
  govtBadge:      { backgroundColor: COLORS.appBg, borderRadius: RADIUS.badge, paddingHorizontal: 8, paddingVertical: 3 },
  govtBadgeText:  { fontSize: 11, color: COLORS.textMuted, fontWeight: '700' },
  address:        { fontSize: 13, color: COLORS.textMuted, marginBottom: 2, fontWeight: '600' },
  hours:          { fontSize: 13, color: COLORS.textMuted, marginBottom: 10, fontWeight: '600' },
  deptStatus:     { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  deptPill:       { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 4 },
  deptDot:        { width: 6, height: 6, borderRadius: 3 },
  deptPillText:   { fontSize: 11, color: COLORS.textDark, fontWeight: '700' },
  updated:        { fontSize: 11, color: COLORS.textMuted, alignSelf: 'flex-end', fontWeight: '600' },
  viewBtn:        { marginTop: 14, borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 12, alignItems: 'center' },
  viewBtnText:    { color: COLORS.primaryBlue, fontSize: 13, fontWeight: '800' },
  emptyState:     { padding: 40, alignItems: 'center' },
  emptyEmoji:     { fontSize: 48, marginBottom: 12 },
  emptyTitle:     { fontSize: 16, fontWeight: '800', color: COLORS.textDark },
  emptyDesc:      { fontSize: 13, color: COLORS.textMuted, marginTop: 4, fontWeight: '600' },
});
