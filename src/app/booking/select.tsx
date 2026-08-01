import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Alert
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_HOSPITALS } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { StatusPill } from '@/components/ui/StatusPill';

interface SelectionItem {
  hospitalId: string;
  hospitalName: string;
  departmentId: string;
  departmentName: string;
  doctorName: string;
  room: string;
  waitStatus: 'clear' | 'moderate' | 'busy';
  slotsLeft: number;
}

export default function DoctorSelectScreen() {
  const params = useLocalSearchParams();
  const symptomArea = (params.symptomArea as string) || 'Cardiology';

  const [matches, setMatches] = useState<SelectionItem[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<SelectionItem | null>(null);
  
  // Date Picker
  const dates = [
    { label: 'Today', value: '28 July 2026', desc: 'Tue' },
    { label: 'Tomorrow', value: '29 July 2026', desc: 'Wed' },
    { label: 'Thursday', value: '30 July 2026', desc: 'Thu' },
  ];
  const [selectedDate, setSelectedDate] = useState(dates[1].value); // Default Tomorrow

  // Time Slots
  const slots = ['08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM'];
  const [selectedSlot, setSelectedSlot] = useState('09:00 AM');

  useEffect(() => {
    // Find all hospitals that have a department matching our query/area
    const found: SelectionItem[] = [];
    MOCK_HOSPITALS.forEach((h) => {
      h.departments.forEach((d) => {
        if (d.id.includes(symptomArea) || d.name.toLowerCase().includes(symptomArea.toLowerCase()) || symptomArea === 'General') {
          found.push({
            hospitalId: h.id,
            hospitalName: h.name,
            departmentId: d.id,
            departmentName: d.name,
            doctorName: d.doctor,
            room: d.room,
            waitStatus: d.waitStatus,
            slotsLeft: d.slotsLeft,
          });
        }
      });
    });
    setMatches(found);
    if (found.length > 0) {
      setSelectedMatch(found[0]);
    }
  }, [symptomArea]);

  const handleContinue = () => {
    if (!selectedMatch) {
      Alert.alert('Selection Required', 'Please select a hospital/doctor.');
      return;
    }
    router.push({
      pathname: '/booking/summary',
      params: {
        ...params,
        hospitalId: selectedMatch.hospitalId,
        hospitalName: selectedMatch.hospitalName,
        departmentId: selectedMatch.departmentId,
        departmentName: selectedMatch.departmentName,
        doctorName: selectedMatch.doctorName,
        room: selectedMatch.room,
        date: selectedDate,
        time: selectedSlot,
      }
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Select Doctor & Time" showBack={true} />
      
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Available OPD Clinics</Text>
        <Text style={styles.sectionSub}>Matching: {symptomArea}</Text>

        <View style={styles.matchesList}>
          {matches.map((item, index) => {
            const isSelected = selectedMatch?.hospitalId === item.hospitalId && selectedMatch?.departmentId === item.departmentId;
            return (
              <TouchableOpacity
                key={index}
                style={[styles.matchCard, isSelected && styles.matchCardActive]}
                onPress={() => setSelectedMatch(item)}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.deptName}>{item.departmentName}</Text>
                  <StatusPill status={item.waitStatus} />
                </View>
                <Text style={styles.hospitalName}>🏥 {item.hospitalName}</Text>
                <Text style={styles.doctorName}>👨‍⚕️ {item.doctorName}</Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.slots}>🪑 {item.slotsLeft} consultation slots left</Text>
                  <Text style={styles.room}>Room: {item.room}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
          {matches.length === 0 && (
            <Text style={styles.emptyText}>No matching clinics found for "{symptomArea}".</Text>
          )}
        </View>

        {/* Date Selector */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Select Date</Text>
        <View style={styles.dateRow}>
          {dates.map((d) => (
            <TouchableOpacity
              key={d.value}
              style={[styles.dateChip, selectedDate === d.value && styles.dateChipActive]}
              onPress={() => setSelectedDate(d.value)}
            >
              <Text style={[styles.dateChipDay, selectedDate === d.value && styles.dateTextActive]}>{d.desc}</Text>
              <Text style={[styles.dateChipLabel, selectedDate === d.value && styles.dateTextActive]}>{d.label}</Text>
              <Text style={[styles.dateChipVal, selectedDate === d.value && styles.dateTextMutedActive]}>{d.value.split(' ').slice(0, 2).join(' ')}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Time Selector */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Select Time Slot</Text>
        <View style={styles.slotsGrid}>
          {slots.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.slotChip, selectedSlot === s && styles.slotChipActive]}
              onPress={() => setSelectedSlot(s)}
            >
              <Text style={[styles.slotText, selectedSlot === s && styles.slotTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <PrimaryButton
          title="Continue to Summary →"
          onPress={handleContinue}
          style={{ marginTop: 32 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  sectionSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 12,
  },
  matchesList: {
    gap: 12,
  },
  matchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOW.card,
  },
  matchCardActive: {
    borderColor: COLORS.primaryBlue,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  deptName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
    flex: 1,
  },
  hospitalName: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  doctorName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: 10,
  },
  slots: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  room: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryBlue,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingVertical: 20,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  dateChip: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOW.card,
  },
  dateChipActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  dateChipDay: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  dateChipLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
    marginVertical: 2,
  },
  dateChipVal: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  dateTextActive: {
    color: '#FFFFFF',
  },
  dateTextMutedActive: {
    color: 'rgba(255,255,255,0.7)',
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  slotChip: {
    width: '31%',
    height: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.divider,
  },
  slotChipActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  slotText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  slotTextActive: {
    color: '#FFFFFF',
  },
});