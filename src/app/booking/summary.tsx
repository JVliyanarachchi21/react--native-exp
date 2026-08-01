import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, Alert
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE, MOCK_PATIENT } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { bookingService } from '@/services/booking.service';
import { useAuthStore } from '@/store/useAuthStore';

export default function BookingSummaryScreen() {
  const params = useLocalSearchParams();
  const [visitType, setVisitType] = useState<'new' | 'followup'>('new');
  const [loading, setLoading] = useState(false);

  const bookingName = params.bookingFor === 'other' ? params.otherName : MOCK_PATIENT.name;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const currentPatient = useAuthStore.getState().patient;
      const patientId = currentPatient ? currentPatient.id : 'P_TEST';

      // Create appointment in SQLite DB (pending payment status)
      const res = await bookingService.createAppointment({
        patientId,
        hospital: (params.hospitalName as string) || '',
        hospitalId: (params.hospitalId as string) || 'H001',
        department: (params.departmentName as string) || '',
        doctorName: (params.doctorName as string) || '',
        room: (params.room as string) || 'Room 3',
        date: (params.date as string) || '',
        time: (params.time as string) || '',
        visitType: visitType,
        symptoms: (params.description as string) || '',
      });

      if (res.success && res.data) {
        setLoading(false);
        // Route to card payment checkout page
        router.push({
          pathname: '/booking/payment',
          params: {
            appointmentId: res.data.id,
            hospitalName: res.data.hospital,
            departmentName: res.data.department,
            doctorName: res.data.doctorName,
            room: res.data.room,
            date: res.data.date,
            time: res.data.time,
            token: res.data.token,
          }
        });
      } else {
        setLoading(false);
        Alert.alert('Error', res.error || 'Failed to initialize booking.');
      }
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', 'Failed to confirm booking. Please check database connection.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Booking Summary" showBack={true} />
      
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Confirm Your Booking</Text>
        <Text style={styles.subtitle}>Review the details before obtaining your digital token.</Text>

        <View style={[styles.card, SHADOW.card]}>
          <Text style={styles.label}>🏥 HOSPITAL</Text>
          <Text style={styles.value}>{params.hospitalName}</Text>
          
          <View style={styles.divider} />
          
          <View style={styles.row}>
            <View style={styles.halfCol}>
              <Text style={styles.label}>🏛 DEPARTMENT</Text>
              <Text style={styles.value}>{params.departmentName}</Text>
            </View>
            <View style={styles.halfCol}>
              <Text style={styles.label}>🚪 ROOM</Text>
              <Text style={styles.value}>{params.room}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>👨‍⚕️ CONSULTING DOCTOR</Text>
          <Text style={styles.value}>{params.doctorName}</Text>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.halfCol}>
              <Text style={styles.label}>📅 DATE</Text>
              <Text style={styles.value}>{params.date}</Text>
            </View>
            <View style={styles.halfCol}>
              <Text style={styles.label}>🕐 TIME</Text>
              <Text style={styles.value}>{params.time}</Text>
            </View>
          </View>
        </View>

        {/* Patient Info Card */}
        <View style={[styles.card, SHADOW.card, { marginTop: 16 }]}>
          <Text style={styles.cardHeader}>Patient Information</Text>
          
          <View style={styles.row}>
            <View style={styles.halfCol}>
              <Text style={styles.label}>NAME</Text>
              <Text style={styles.value}>{bookingName}</Text>
            </View>
            <View style={styles.halfCol}>
              <Text style={styles.label}>NIC</Text>
              <Text style={styles.value}>{params.bookingFor === 'other' ? 'N/A' : MOCK_PATIENT.nic}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>SYMPTOMS REPORTED</Text>
          <Text style={[styles.value, { fontStyle: 'italic' }]}>"{params.description || 'General symptoms'}"</Text>
        </View>

        {/* Booking configuration */}
        <View style={[styles.card, SHADOW.card, { marginTop: 16 }]}>
          <Text style={styles.label}>VISIT TYPE</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, visitType === 'new' && styles.toggleBtnActive]}
              onPress={() => setVisitType('new')}
            >
              <Text style={[styles.toggleBtnText, visitType === 'new' && styles.toggleBtnTextActive]}>New Consultation</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, visitType === 'followup' && styles.toggleBtnActive]}
              onPress={() => setVisitType('followup')}
            >
              <Text style={[styles.toggleBtnText, visitType === 'followup' && styles.toggleBtnTextActive]}>Follow-up Visit</Text>
            </TouchableOpacity>
          </View>
        </View>

        <PrimaryButton
          title="Confirm & Generate Token"
          onPress={handleConfirm}
          loading={loading}
          style={{ marginTop: 24 }}
        />
        
        <TouchableOpacity style={styles.cancelLink} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.cancelText}>Cancel Booking</Text>
        </TouchableOpacity>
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
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 16,
  },
  cardHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  label: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 4,
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 12,
  },
  row: {
    flexDirection: 'row',
  },
  halfCol: {
    flex: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.appBg,
    borderRadius: RADIUS.button,
    padding: 3,
    marginTop: 6,
  },
  toggleBtn: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.button - 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    backgroundColor: COLORS.primaryBlue,
  },
  toggleBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  toggleBtnTextActive: {
    color: '#FFFFFF',
  },
  cancelLink: {
    alignItems: 'center',
    marginTop: 16,
  },
  cancelText: {
    fontSize: 14,
    color: COLORS.emergencyRed,
    fontWeight: '700',
  },
});