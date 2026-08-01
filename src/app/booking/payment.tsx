import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView, TextInput, KeyboardAvoidingView, Platform, Alert
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { api } from '@/services/api';
import { useLangStore } from '@/store/useLangStore';

export default function BookingPaymentScreen() {
  const { t } = useLangStore();
  const params = useLocalSearchParams();
  
  const appointmentId = (params.appointmentId as string) || '';
  const hospitalName = (params.hospitalName as string) || '';
  const departmentName = (params.departmentName as string) || '';
  const doctorName = (params.doctorName as string) || '';
  const date = (params.date as string) || '';
  const time = (params.time as string) || '';
  const token = (params.token as string) || '047';
  const room = (params.room as string) || 'Room 3';

  // Form State
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    if (!cardHolder.trim()) {
      Alert.alert('Validation Error', 'Please enter the cardholder name.');
      return;
    }
    if (!cardNumber || cardNumber.length < 16) {
      Alert.alert('Validation Error', 'Please enter a valid 16-digit credit card number.');
      return;
    }
    if (!expiry || expiry.length < 4) {
      Alert.alert('Validation Error', 'Please enter expiry date (MM/YY).');
      return;
    }
    if (!cvv || cvv.length < 3) {
      Alert.alert('Validation Error', 'Please enter a 3-digit CVV code.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/payment/charge', {
        appointmentId,
        amount: 350.00,
        cardHolder,
        cardNumber,
      });

      if (res.data.success) {
        Alert.alert(
          '💳 Checkout Successful',
          `OPD Fee Paid. Transaction Reference: ${res.data.data.transactionRef}`,
          [
            {
              text: 'Generate Token Pass',
              onPress: () => {
                router.replace({
                  pathname: '/booking/token',
                  params: {
                    appointmentId,
                    hospitalName,
                    departmentName,
                    doctorName,
                    date,
                    time,
                    token,
                    room,
                    transactionRef: res.data.data.transactionRef,
                  }
                });
              }
            }
          ]
        );
      } else {
        Alert.alert('Declined', res.data.error || 'Payment transaction was declined by processor.');
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Payment gateway connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title={t('confirmBooking')} showBack={true} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Appointment Recap */}
          <View style={[styles.card, SHADOW.card]}>
            <Text style={styles.hospital}>{hospitalName}</Text>
            <Text style={styles.dept}>{departmentName} · {room}</Text>
            <Text style={styles.doc}>{doctorName}</Text>
            <Text style={styles.dateTime}>📅 {date} · 🕐 {time}</Text>
          </View>

          {/* Pricing Details */}
          <View style={[styles.card, SHADOW.card]}>
            <Text style={styles.cardHeader}>💳 OPD Channeling Charge Summary</Text>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Consultation Booking Fee</Text>
              <Text style={styles.priceVal}>LKR 250.00</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Government OPD Service Levy</Text>
              <Text style={styles.priceVal}>LKR 100.00</Text>
            </View>
            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Charge</Text>
              <Text style={styles.totalVal}>LKR 350.00</Text>
            </View>
          </View>

          {/* Payment Card Details Form */}
          <View style={[styles.card, SHADOW.card]}>
            <Text style={styles.cardHeader}>Credit / Debit Card</Text>

            <Text style={styles.inputLabel}>Cardholder Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. N. P. Perera"
              placeholderTextColor={COLORS.textMuted}
              value={cardHolder}
              onChangeText={setCardHolder}
            />

            <Text style={[styles.inputLabel, { marginTop: 16 }]}>Card Number</Text>
            <TextInput
              style={styles.input}
              placeholder="4111 2222 3333 4444"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              maxLength={16}
              value={cardNumber}
              onChangeText={(val) => setCardNumber(val.replace(/[^0-9]/g, ''))}
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { marginTop: 16 }]}>Expiry Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="MM/YY"
                  placeholderTextColor={COLORS.textMuted}
                  maxLength={5}
                  value={expiry}
                  onChangeText={setExpiry}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={[styles.inputLabel, { marginTop: 16 }]}>CVV Code</Text>
                <TextInput
                  style={styles.input}
                  placeholder="123"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="number-pad"
                  maxLength={3}
                  value={cvv}
                  onChangeText={(val) => setCvv(val.replace(/[^0-9]/g, ''))}
                />
              </View>
            </View>
          </View>

          <PrimaryButton
            title="💳 Secure Pay LKR 350.00"
            onPress={handlePay}
            loading={loading}
            variant="success"
            style={{ marginTop: 24 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.appBg },
  scrollContent:    { padding: 16, paddingBottom: 40 },
  card:             { backgroundColor: '#fff', borderRadius: RADIUS.card, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: COLORS.divider },
  hospital:         { fontSize: 16, fontWeight: '800', color: COLORS.textDark },
  dept:             { fontSize: 13, color: COLORS.textMuted, marginTop: 4, fontWeight: '600' },
  doc:              { fontSize: 14, fontWeight: '700', color: COLORS.textDark, marginTop: 6 },
  dateTime:         { fontSize: 13, color: COLORS.primaryBlue, fontWeight: '700', marginTop: 8 },
  cardHeader:       { fontSize: 15, fontWeight: '800', color: COLORS.textDark, marginBottom: 12, letterSpacing: -0.3 },
  priceRow:         { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
  priceLabel:       { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  priceVal:         { fontSize: 13, color: COLORS.textDark, fontWeight: '700' },
  totalRow:         { borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 10, marginTop: 8 },
  totalLabel:       { fontSize: 15, fontWeight: '800', color: COLORS.textDark },
  totalVal:         { fontSize: 16, fontWeight: '800', color: COLORS.tealGreen },
  inputLabel:       { fontSize: 12, color: COLORS.textMuted, fontWeight: '700', marginBottom: 6 },
  input:            { height: 44, borderWidth: 1.5, borderColor: COLORS.divider, borderRadius: RADIUS.button, paddingHorizontal: 12, fontSize: 14, color: COLORS.textDark, backgroundColor: COLORS.appBg },
  row:              { flexDirection: 'row' },
});
