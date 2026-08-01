import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView,
  ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Alert
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { authService } from '@/services/auth.service';

export default function RegisterScreen() {
  const [phone, setPhone] = useState('');
  const [nic, setNic] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!phone || phone.length < 9) {
      Alert.alert('Invalid Phone', 'Please enter a valid phone number.');
      return;
    }
    if (!nic || nic.length < 10) {
      Alert.alert('Invalid NIC', 'Please enter a valid Sri Lankan NIC number.');
      return;
    }
    if (!consent) {
      Alert.alert('Consent Required', 'You must agree to the Terms of Service and Privacy Policy to register.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.registerPhone(phone, nic);
      if (res.success && res.data) {
        // Show simulated feature phone SMS alert containing the random database OTP code!
        Alert.alert(
          '💬 SMS Gateway Simulator',
          `SMS sent to +94 ${phone}:\n"Your MediQ verification code is: ${res.data.otp}"`,
          [
            {
              text: 'Verify Code Now',
              onPress: () => {
                router.push({
                  pathname: '/(auth)/otp',
                  params: { sessionId: res.data.sessionId, phone, nic }
                });
              }
            }
          ]
        );
      } else {
        Alert.alert('Error', res.error || 'Failed to register. Please try again.');
      }
    } catch {
      Alert.alert('Error', 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Create Account" showBack={true} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.logo}>MediQ</Text>
            <Text style={styles.sub}>Sri Lanka's Digital OPD Booking System</Text>
          </View>

          <View style={[styles.card, SHADOW.card]}>
            <Text style={styles.label}>Mobile Number</Text>
            <View style={styles.phoneInputRow}>
              <View style={styles.prefix}>
                <Text style={styles.prefixText}>+94</Text>
              </View>
              <TextInput
                style={styles.phoneInput}
                placeholder="77 123 4567"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="phone-pad"
                maxLength={9}
                value={phone}
                onChangeText={(val) => setPhone(val.replace(/[^0-9]/g, ''))}
              />
            </View>
            <Text style={styles.helper}>We will send a 4-digit code to this number.</Text>

            <Text style={[styles.label, { marginTop: 20 }]}>NIC Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 199012345678 or 901234567V"
              placeholderTextColor={COLORS.textMuted}
              maxLength={12}
              value={nic}
              onChangeText={(val) => setNic(val.toUpperCase())}
            />
            <Text style={styles.helper}>Used for hospital health records validation.</Text>

            {/* Consent Checkbox */}
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setConsent(!consent)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
                {consent && <Text style={styles.checkboxTick}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>
                I consent to share my health metadata and agree to the Terms of Service.
              </Text>
            </TouchableOpacity>

            <PrimaryButton
              title="Send OTP Code"
              onPress={handleRegister}
              loading={loading}
              style={{ marginTop: 24 }}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.replace('/(tabs)')}>
              <Text style={styles.linkText}>Log in here</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  scrollContent: {
    padding: 20,
    justifyContent: 'center',
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primaryBlue,
  },
  sub: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 20,
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginBottom: 8,
  },
  phoneInputRow: {
    flexDirection: 'row',
    height: 48,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
    borderRadius: RADIUS.button,
    overflow: 'hidden',
  },
  prefix: {
    width: 60,
    backgroundColor: COLORS.appBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1.5,
    borderRightColor: COLORS.divider,
  },
  prefixText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 12,
    fontSize: 15,
    color: COLORS.textDark,
  },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
    borderRadius: RADIUS.button,
    paddingHorizontal: 12,
    fontSize: 15,
    color: COLORS.textDark,
  },
  helper: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primaryBlue,
  },
  checkboxTick: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  linkText: {
    fontSize: 14,
    color: COLORS.primaryBlue,
    fontWeight: '700',
  },
});
